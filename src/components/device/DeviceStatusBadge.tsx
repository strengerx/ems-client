import { memo } from "react";

import type { IDeviceClientResponse } from "../../types/device";

interface DeviceStatusBadgeProps {
    status: IDeviceClientResponse["status"];
    currentActivity: IDeviceClientResponse["currentActivity"];
}

const DeviceStatusBadge = ({ status, currentActivity }: DeviceStatusBadgeProps) => {
    const isOnline = status === "online";

    return (
        <div className="flex flex-col gap-1">
            <span
                className={`inline-flex w-fit items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold ${isOnline
                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400"}`}
            >
                <span
                    className={`h-1.5 w-1.5 rounded-full ${isOnline ? "bg-emerald-500" : "bg-slate-400"}`}
                />
                {status}
            </span>

            {currentActivity && (
                <span
                    className={`text-[11px] ${currentActivity.idle ? "text-amber-500" : "text-emerald-500"}`}
                >
                    {currentActivity.idle ? "Idle" : "Active"}
                </span>
            )}
        </div>
    );
};

export default memo(DeviceStatusBadge);
