import axios from "axios";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { useState } from "react";

interface ModuleErrorProps {
    error: Error;
    refetch: () => void | Promise<unknown>;
}

const ModuleError = ({ error, refetch }: ModuleErrorProps) => {
    const [isRefetching, setIsRefetching] = useState(false);

    const status = axios.isAxiosError(error)
        ? error.response?.status
        : undefined;

    let title = "System Error Occurred";
    let message =
        error?.message || "Failed to load the requested dashboard module.";

    switch (status) {
        case 401:
            title = "Authentication Required";
            message =
                "Your session has expired. Please sign in again to continue.";
            break;

        case 403:
            title = "Wait a minute... who are you? 🤨";
            message =
                "You're not authorized to access this resource. Please verify your identity or contact your administrator.";
            break;

        case 404:
            title = "Resource Not Found";
            message =
                "The requested resource could not be found. It may have been moved or deleted.";
            break;

        case 429:
            title = "Too Many Requests";
            message =
                "You're making requests too quickly. Please wait a moment and try again.";
            break;

        case 500:
            title = "Internal Server Error";
            message =
                "Something went wrong on our side. Please try again shortly.";
            break;

        case 503:
            title = "Service Unavailable";
            message =
                "The service is temporarily unavailable. Please try again in a few moments.";
            break;
    }

    const handleRetry = async () => {
        setIsRefetching(true);

        try {
            await refetch();
        } catch (err) {
            console.error("Retry attempt failed:", err);
        } finally {
            setIsRefetching(false);
        }
    };

    return (
        <div className="flex flex-col gap-4 rounded-xl border border-red-200 bg-red-50/60 p-4 transition-colors duration-200 dark:border-red-900/50 dark:bg-red-950/20 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400 sm:mt-0" />

                <div className="space-y-1">
                    <p className="text-sm font-semibold text-red-900 dark:text-red-200">
                        {title}
                    </p>

                    <p className="text-xs font-medium text-red-700 dark:text-red-400/80">
                        {message}
                    </p>

                    {status && (
                        <p className="text-[11px] text-red-600/80 dark:text-red-500">
                            Error Code: HTTP {status}
                        </p>
                    )}
                </div>
            </div>

            <button
                type="button"
                onClick={handleRetry}
                disabled={isRefetching}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-all hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 sm:w-auto"
            >
                <RefreshCw
                    className={`h-3.5 w-3.5 ${isRefetching ? "animate-spin" : ""
                        }`}
                />

                {isRefetching ? "Retrying..." : "Retry"}
            </button>
        </div>
    );
};

export default ModuleError;