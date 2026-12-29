import {
    Activity,
    Search,
    Filter,
    RefreshCw,
    Monitor,
    User,
    Clock,
} from "lucide-react";
import ModuleLoading from "../../components/loading/ModuleLoading";
import ModuleError from "../../components/error/ModuleError";
import { formatRelativeTime } from "../../utils/formatRelativeTime";
import useRecentActivities from "../../hooks/useRecentActivities";

const ActivitiesPage = () => {
    const {
        data,
        isLoading,
        isError,
        error,
        refetch,
        isFetching,
    } = useRecentActivities();

    const activities = data?.data.data || [];
    const totalActivity = data?.data.total

    const activeSessions = activities.filter(
        (activity) => !activity.endedAt
    ).length;

    if (isLoading) {
        return <ModuleLoading label="activities" />;
    }

    if (isError) {
        return <ModuleError error={error} refetch={refetch} />;
    }

    return (
        <div className="space-y-6">
            {/* HEADER */}
            <section className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
                <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 dark:bg-orange-950/40 px-2.5 py-0.5 text-xs font-semibold text-orange-600 dark:text-orange-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-pulse" />
                        Activity Monitoring
                    </div>

                    <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Activities
                    </h1>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Monitor employee application usage and activity logs.
                    </p>
                </div>

                {/* CONTROLS */}
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <div className="relative">
                        <Search
                            size={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                        />
                        <input
                            placeholder="Search activities..."
                            className="h-9 w-full sm:w-64 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 pl-9 pr-4 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-blue-500 focus:outline-hidden focus:ring-1 focus:ring-blue-500 transition-colors"
                        />
                    </div>

                    <button className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 px-3.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-2xs transition-all active:scale-[0.99] cursor-pointer">
                        <Filter size={14} className="text-slate-400 dark:text-slate-500" />
                        Filter
                    </button>

                    <button
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 px-3.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-2xs transition-all active:scale-[0.99] disabled:opacity-60 cursor-pointer"
                    >
                        <RefreshCw
                            size={14}
                            className={`text-slate-400 dark:text-slate-500 ${isFetching ? "animate-spin" : ""}`}
                        />
                        Refresh
                    </button>
                </div>
            </section>

            {/* STATS */}
            <section className="grid gap-4 sm:grid-cols-4">
                <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 p-5 rounded-xl shadow-xs">
                    <p className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                        Total Activities
                    </p>
                    <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {totalActivity}
                    </h2>
                </div>

                <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 p-5 rounded-xl shadow-xs">
                    <p className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                        Active Sessions
                    </p>
                    <h2 className="mt-3 text-3xl font-bold tracking-tight text-blue-600 dark:text-blue-400">
                        {activeSessions}
                    </h2>
                </div>
            </section>

            {/* ACTIVITY LOGS TABLE */}
            <section className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
                <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/20">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        Activity Logs
                    </h2>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                        All collected application usage records.
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/40 text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
                                <th className="px-6 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <Activity size={14} className="text-slate-400" />
                                        Application
                                    </div>
                                </th>
                                <th className="px-6 py-3.5">Window</th>
                                <th className="px-6 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <Monitor size={14} className="text-slate-400" />
                                        Device
                                    </div>
                                </th>
                                <th className="px-6 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <User size={14} className="text-slate-400" />
                                        User
                                    </div>
                                </th>
                                <th className="px-6 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <Clock size={14} className="text-slate-400" />
                                        Duration
                                    </div>
                                </th>
                                <th className="px-6 py-3.5">Started</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm text-slate-700 dark:text-slate-300">
                            {activities.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-6 py-12 text-center text-sm font-medium text-slate-400 dark:text-slate-500 bg-white dark:bg-[#1E293B]"
                                    >
                                        No activities found matching log history.
                                    </td>
                                </tr>
                            ) : (
                                activities.map((activity) => (
                                    <tr
                                        key={activity._id}
                                        className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors duration-150"
                                    >
                                        {/* APP */}
                                        <td className="px-6 py-4">
                                            <div className="font-semibold text-slate-900 dark:text-slate-100">
                                                {activity.appName ?? "Unknown"}
                                            </div>
                                            <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                                                {activity.action ?? "Activity"}
                                            </div>
                                        </td>

                                        {/* WINDOW */}
                                        <td className="px-6 py-4 max-w-sm truncate text-slate-600 dark:text-slate-300">
                                            {activity.windowTitle ?? "-"}
                                        </td>

                                        {/* DEVICE */}
                                        <td className="px-6 py-4">
                                            <div className="font-semibold text-slate-900 dark:text-slate-100">
                                                {activity.device?.hostname || activity.deviceId}
                                            </div>
                                            <div className="flex flex-col gap-0.5 mt-1">
                                                {activity.device?.ipAddress && (
                                                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                                                        {activity.device.ipAddress}
                                                    </div>
                                                )}
                                                <div className="mt-1">
                                                    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold ${activity.device?.status === "online"
                                                        ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400"
                                                        : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                                                        }`}>
                                                        <span className={`h-1.5 w-1.5 rounded-full ${activity.device?.status === "online" ? "bg-emerald-500" : "bg-slate-400"}`} />
                                                        {activity.device?.status ?? "offline"}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        {/* USER */}
                                        <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-200">
                                            {activity.device?.username ?? "-"}
                                        </td>

                                        {/* DURATION */}
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-400 font-medium">
                                            {activity.duration
                                                ? `${Math.floor(activity.duration / 60)}m ${activity.duration % 60}s`
                                                : "-"}
                                        </td>

                                        {/* STARTED */}
                                        <td className="px-6 py-4 text-xs text-slate-400 dark:text-slate-500 font-medium">
                                            {activity.startedAt ? formatRelativeTime(activity.startedAt) : "-"}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
};

export default ActivitiesPage;
