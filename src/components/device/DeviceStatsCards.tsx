import type { DeviceStats } from "../../utils/deviceMapper";

interface DeviceStatsCardsProps {
    stats: DeviceStats;
}

const DeviceStatsCards = ({ stats }: DeviceStatsCardsProps) => {
    return (
        <section className="grid gap-4 sm:grid-cols-3">
            <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 p-5 rounded-xl shadow-xs">
                <p className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                    Total Devices
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {stats.total}
                </h2>
            </div>

            <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 p-5 rounded-xl shadow-xs">
                <p className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                    Online
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                    {stats.online}
                </h2>
            </div>

            <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 p-5 rounded-xl shadow-xs">
                <p className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                    Offline
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-400 dark:text-slate-500">
                    {stats.offline}
                </h2>
            </div>
        </section>
    );
};

export default DeviceStatsCards;
