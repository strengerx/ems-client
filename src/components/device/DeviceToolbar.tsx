import { Search, RefreshCw } from "lucide-react";

import type { DeviceStatusFilter } from "../../types/device";
import DeviceFilters from "./DeviceFilters";

interface DeviceToolbarProps {
    query: string;
    onQueryChange: (value: string) => void;
    statusFilter: DeviceStatusFilter;
    onStatusFilterChange: (value: DeviceStatusFilter) => void;
    onRefresh: () => void;
    isRefreshing: boolean;
}

const DeviceToolbar = ({
    query,
    onQueryChange,
    statusFilter,
    onStatusFilterChange,
    onRefresh,
    isRefreshing,
}: DeviceToolbarProps) => {
    return (
        <section className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
            <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/50 px-2.5 py-0.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400 animate-pulse" />
                    Infrastructure Live
                </div>

                <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Devices
                </h1>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Monitor employee hardware status, operating systems, and network health parameters.
                </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="relative">
                    <Search
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                    />
                    <input
                        value={query}
                        onChange={(event) => onQueryChange(event.target.value)}
                        placeholder="Search hardware, users..."
                        className="h-9 w-full sm:w-64 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 pl-9 pr-4 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-blue-500 focus:outline-hidden focus:ring-1 focus:ring-blue-500 transition-colors"
                    />
                </div>

                <DeviceFilters value={statusFilter} onChange={onStatusFilterChange} />

                <button
                    onClick={onRefresh}
                    disabled={isRefreshing}
                    className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 px-3.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-2xs transition-all active:scale-[0.99] disabled:opacity-60 cursor-pointer"
                >
                    <RefreshCw
                        size={14}
                        className={`text-slate-400 dark:text-slate-500 ${isRefreshing ? "animate-spin" : ""}`}
                    />
                    Refresh
                </button>
            </div>
        </section>
    );
};

export default DeviceToolbar;
