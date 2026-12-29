import { useSearchParams } from "react-router-dom";
import { Pager, Refresh, Status, Title } from "../../components/Operations";
import { useReport, type Page } from "../../services/operations";
import type { IActivitiesClientResponse as Activity } from "../../types/activities";

function boundary(day: string | null, offset = 0) {
    if (!day) return undefined;
    const date = new Date(day + "T00:00:00");
    if (!Number.isFinite(+date)) return undefined;
    date.setDate(date.getDate() + offset);
    return date.toISOString();
}

export default function ActivitiesPage() {
    const [params, set] = useSearchParams();
    const page = Math.max(1, Number.parseInt(params.get("page") || "1") || 1);
    const day = params.get("period") === "day";
    const result = useReport<Page<Activity>>("activities", {
        deviceId: params.get("deviceId") || undefined,
        appName: params.get("appName") || undefined,
        from: boundary(params.get("from")),
        to: boundary(params.get("to"), 1),
        period: day ? "day" : undefined,
        page,
        limit: 20,
    });
    return (
        <div className="space-y-5">
            <Title
                title="Activity history"
                detail={
                    day
                        ? "Last 24 hours · Apply filters to change the range"
                        : "Start times in your local time zone · Inclusive dates"
                }
            >
                <Refresh query={result} />
            </Title>
            <section className="panel">
                <form
                    key={params.toString()}
                    className="p-5 flex flex-wrap gap-3 items-end"
                    onSubmit={(e) => {
                        e.preventDefault();
                        const next = new URLSearchParams();
                        for (const [key, value] of new FormData(e.currentTarget))
                            if (String(value).trim()) next.set(key, String(value).trim());
                        const to = e.currentTarget.elements.namedItem("to") as HTMLInputElement;
                        if (to.value && to.value < (next.get("from") || "")) {
                            to.setCustomValidity("End date must not precede start date.");
                            to.reportValidity();
                            to.setCustomValidity("");
                            return;
                        }
                        set(next);
                    }}
                >
                    <label className="filter flex-1 min-w-40">
                        Device ID
                        <input
                            name="deviceId"
                            className="field"
                            defaultValue={params.get("deviceId") || ""}
                            placeholder="All devices"
                        />
                    </label>
                    <label className="filter flex-1 min-w-36">
                        Application
                        <input
                            name="appName"
                            maxLength={128}
                            className="field"
                            defaultValue={params.get("appName") || ""}
                            placeholder="Exact app name"
                        />
                    </label>
                    <label className="filter">
                        From
                        <input
                            name="from"
                            type="date"
                            className="field"
                            defaultValue={params.get("from") || ""}
                        />
                    </label>
                    <label className="filter">
                        To
                        <input name="to" type="date" className="field" defaultValue={params.get("to") || ""} />
                    </label>
                    <button className="primary">Apply filters</button>
                    <button
                        type="button"
                        className="control"
                        onClick={(e) => {
                            e.currentTarget.form?.reset();
                            set({});
                        }}
                    >
                        Reset
                    </button>
                </form>
                <Status query={result} />
                {result.data && (
                    <>
                        <p className="muted px-5 pb-4">
                            {result.data.total} {result.data.total === 1 ? "event" : "events"} · Newest first
                        </p>
                        <div className="overflow-x-auto">
                            <table className="grid-table">
                                <thead>
                                    <tr>
                                        <th>Application</th>
                                        <th>Device</th>
                                        <th>Started</th>
                                        <th>Ended</th>
                                        <th>Duration</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {result.data.data.map((row) => (
                                        <tr key={row._id}>
                                            <td className="font-semibold">{row.appName || "—"}</td>
                                            <td className="break-all min-w-36">
                                                {row.device?.hostname || row.deviceId}
                                            </td>
                                            <td>{new Date(row.startedAt).toLocaleString()}</td>
                                            <td>
                                                {row.endedAt ? new Date(row.endedAt).toLocaleString() : "—"}
                                            </td>
                                            <td className="whitespace-nowrap">
                                                {row.duration == null
                                                    ? "—"
                                                    : row.duration.toLocaleString() + " s"}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {!result.data.data.length && (
                            <p className="record">No activity matches these filters.</p>
                        )}
                        <Pager
                            {...result.data}
                            change={(n) => {
                                const next = new URLSearchParams(params);
                                next.set("page", String(n));
                                set(next);
                            }}
                        />
                    </>
                )}
            </section>
        </div>
    );
}
