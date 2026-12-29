import { Link } from "react-router-dom";
import { ArrowUpRight, Monitor, Radio, UserRoundMinus, History } from "lucide-react";
import { useReport, type Overview, type Page } from "../../services/operations";
import type { IActivitiesClientResponse } from "../../types/activities";
import { Refresh, Status, Title } from "../../components/Operations";

export default function DashboardPage() {
    const summary = useReport<Overview>("devices/overview");
    const recent = useReport<Page<IActivitiesClientResponse>>("activities/recent", { limit: 6 });
    const data = summary.data;
    return (
        <div className="space-y-6">
            <Title
                title="Fleet overview"
                detail={
                    data
                        ? "Updated " +
                          new Date(data.asOf).toLocaleTimeString() +
                          " · Refreshes every 30 seconds"
                        : "Fleet and activity totals"
                }
            >
                <Refresh
                    query={{
                        isFetching: summary.isFetching || recent.isFetching,
                        refetch: () => Promise.all([summary.refetch(), recent.refetch()]),
                    }}
                />
            </Title>
            <Status query={summary} />
            {data && (
                <>
                    <div className="grid gap-4 grid-cols-2 xl:grid-cols-4">
                        {[
                            { label: "All devices", n: data.total, path: "/devices", icon: Monitor },
                            { label: "Online", n: data.online, path: "/devices?status=online", icon: Radio },
                            {
                                label: "Unassigned",
                                n: data.unassigned,
                                path: "/devices?unassigned=true",
                                icon: UserRoundMinus,
                            },
                            {
                                label: "Events · 24h",
                                n: data.activities,
                                path: "/activities?period=day",
                                icon: History,
                            },
                        ].map(({ label, n, path, icon: Icon }) => (
                            <Link className="panel p-4 sm:p-5 hover:border-blue-400" key={label} to={path}>
                                <div className="flex justify-between items-center">
                                    <Icon className="text-blue-600" size={20} />
                                    <ArrowUpRight size={15} />
                                </div>
                                <strong className="block text-3xl mt-4 tabular-nums">
                                    {n.toLocaleString()}
                                </strong>
                                <span className="muted">{label}</span>
                            </Link>
                        ))}
                    </div>
                    <section className="panel p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2>Device connectivity</h2>
                            <Link className="action" to="/devices?status=offline">
                                {data.offline} offline →
                            </Link>
                        </div>
                        <div className="rounded-full bg-slate-200 dark:bg-slate-700 h-2.5 overflow-hidden">
                            <div
                                className="h-full bg-emerald-500"
                                style={{ width: (data.total ? (100 * data.online) / data.total : 0) + "%" }}
                            />
                        </div>
                        <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
                            <span>
                                {data.online} of {data.total} online
                            </span>
                            <span>{data.reporting} reporting queue depth</span>
                            <span>{data.attention} with sync warnings</span>
                            <span>{data.online - data.reporting} without queue depth</span>
                        </div>
                    </section>
                </>
            )}
            <Status query={recent} />
            {recent.data && (
                <section className="panel">
                    <div className="flex justify-between p-5">
                        <h2>Recent activity</h2>
                        <Link to="/activities" className="action">
                            View history →
                        </Link>
                    </div>
                    {!recent.data.data.length && (
                        <p className="muted px-5 pb-5">No activity has been received.</p>
                    )}
                    {recent.data.data.map((row) => (
                        <div key={row._id} className="record grid sm:grid-cols-3 gap-1">
                            <strong>{row.appName || "Unknown app"}</strong>
                            <span className="truncate">{row.device?.hostname || row.deviceId}</span>
                            <time className="muted sm:text-right">
                                {new Date(row.startedAt).toLocaleString()}
                            </time>
                        </div>
                    ))}
                </section>
            )}
        </div>
    );
}
