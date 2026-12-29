import { memo } from "react";

import type { IDeviceClientResponse } from "../../types/device";
import { formatRelativeTime } from "../../utils/formatRelativeTime";
import DeviceStatusBadge from "./DeviceStatusBadge";

interface DeviceTableRowProps {
    device: IDeviceClientResponse;
}

const DeviceTableRow = ({ device }: DeviceTableRowProps) => {
    console.log("[live-device-debug] DeviceTableRow:render", {
        deviceId: device._id,
        status: device.status,
        activity: device.currentActivity?.appName,
        idle: device.currentActivity?.idle,
        lastSeen: device.lastSeen,
    });

    return (
        <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors duration-150">
            {/* Device */}
            <td className="px-6 py-4">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                    {device.hostname}
                </div>

                <div className="flex flex-col gap-0.5 mt-1">
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        {device.ipAddress}
                    </div>

                    <div className="text-[11px] text-slate-400 dark:text-slate-500">
                        Agent v{device.agentVersion}
                    </div>
                </div>
            </td>

            {/* User */}
            <td className="px-6 py-4">
                <div className="font-medium text-slate-900 dark:text-slate-200">
                    {device.username}
                </div>
            </td>

            {/* System */}
            <td className="px-6 py-4">
                <div className="font-medium text-slate-900 dark:text-slate-200">
                    {device.operatingSystemStructured.platform}
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-52">
                    {device.cpu.brand}
                </div>
            </td>

            {/* Current Activity */}
            <td className="px-6 py-4">
                {device.currentActivity ? (
                    <>
                        <div className="font-medium text-slate-900 dark:text-slate-200">
                            {device.currentActivity.appName}
                        </div>

                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-60">
                            {device.currentActivity.windowTitle}
                        </div>
                    </>
                ) : (
                    <span className="text-slate-400">No activity</span>
                )}
            </td>

            {/* Resources */}
            <td className="px-6 py-4">
                <div className="text-xs space-y-1">
                    <div>
                        CPU: <span className="font-medium">{device.metrics.cpuUsage.toFixed(0)}%</span>
                    </div>

                    <div>
                        RAM: <span className="font-medium">{device.metrics.memoryUsage.toFixed(0)}%</span>
                    </div>
                </div>
            </td>

            {/* Status */}
            <td className="px-6 py-4">
                <DeviceStatusBadge
                    status={device.status}
                    currentActivity={device.currentActivity}
                />
            </td>

            {/* Last Seen */}
            <td className="px-6 py-4 text-xs text-slate-400 dark:text-slate-500 font-medium">
                {device.lastSeen ? formatRelativeTime(device.lastSeen) : "Never"}
            </td>
        </tr>
    );
};

// Reference-equality is deliberate: the cache-update utilities guarantee an
// unaffected device keeps its exact previous object identity, so the
// default (shallow prop) comparison from memo() is exactly what we want —
// no custom comparator needed.
export default memo(DeviceTableRow);
