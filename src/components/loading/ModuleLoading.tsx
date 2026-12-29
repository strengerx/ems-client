import { Loader2 } from "lucide-react";

interface ModuleLoadingProps {
    label?: string;
}

const ModuleLoading = ({ label }: ModuleLoadingProps) => {
    return (
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1E293B] p-4 shadow-xs max-w-full animate-pulse">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-900/50 text-blue-600 dark:text-blue-400">
                <Loader2 className="h-4 w-4 animate-spin" />
            </div>
            <div className="flex flex-col">
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    Loading {label || "module"}...
                </span>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                    Establishing secure handshake
                </span>
            </div>
        </div>
    );
};

export default ModuleLoading;