import { ChevronLeft, ChevronRight } from "lucide-react";

interface DevicePaginationProps {
    page: number;
    totalPages: number;
    canGoNext: boolean;
    canGoPrev: boolean;
    onNext: () => void;
    onPrev: () => void;
}

const DevicePagination = ({
    page,
    totalPages,
    canGoNext,
    canGoPrev,
    onNext,
    onPrev,
}: DevicePaginationProps) => {
    if (totalPages <= 1) return null;

    return (
        <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 px-6 py-3.5">
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                Page {page} of {totalPages}
            </span>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    aria-label="Previous page" onClick={onPrev}
                    disabled={!canGoPrev}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                    <ChevronLeft size={14} />
                </button>

                <button
                    type="button"
                    aria-label="Next page" onClick={onNext}
                    disabled={!canGoNext}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                    <ChevronRight size={14} />
                </button>
            </div>
        </div>
    );
};

export default DevicePagination;
