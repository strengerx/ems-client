import type { DeviceStatusFilter } from "../../types/device";

interface DeviceFiltersProps {
    value: DeviceStatusFilter;
    onChange: (value: DeviceStatusFilter) => void;
}

const OPTIONS: { value: DeviceStatusFilter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "online", label: "Online" },
    { value: "offline", label: "Offline" },
];

const DeviceFilters = ({ value, onChange }: DeviceFiltersProps) => {
    return (
        <div className="inline-flex h-9 items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 p-0.5 shadow-2xs">
            {OPTIONS.map((option) => {
                const isActive = option.value === value;
                return (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => onChange(option.value)}
                        className={`h-8 rounded-md px-3 text-sm font-semibold transition-colors cursor-pointer ${isActive
                            ? "bg-blue-600 text-white"
                            : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                            }`}
                    >
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
};

export default DeviceFilters;
