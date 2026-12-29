import type { QueryClient } from "@tanstack/react-query";

import type { ApiResponse } from "../types/api";
import type { IDeviceClientResponse } from "../types/device";
import type { HeartbeatEvent } from "../types/heartbeat";

export const DEVICES_QUERY_KEY = ["devices"] as const;

type DevicesResponse = ApiResponse<IDeviceClientResponse[]>;

/**
 * A heartbeat is only applied if it is at least as new as the device's
 * current lastSeen. This is what prevents an out-of-order / delayed
 * heartbeat event from clobbering more recent data — the exact
 * "heartbeat overwriting newer data" bug called out in the refactor brief.
 */
function isHeartbeatNewer(
    currentLastSeen: string | null,
    incomingTimestamp: string
): boolean {
    if (!currentLastSeen) return true;

    const current = new Date(currentLastSeen).getTime();
    const incoming = new Date(incomingTimestamp).getTime();

    // Treat unparsable timestamps as acceptable rather than silently
    // dropping the update.
    if (Number.isNaN(current) || Number.isNaN(incoming)) return true;

    return incoming >= current;
}

function mergeHeartbeatIntoDevice(
    device: IDeviceClientResponse,
    heartbeat: HeartbeatEvent
): IDeviceClientResponse {
    const nextStartedAt = new Date(heartbeat.activity.startedAt).toISOString();

    return {
        ...device,

        // Heartbeats are evidence that the device is alive. The client-side
        // freshness threshold decides whether the device should be shown as
        // online or offline, so we should not trust an incoming status value
        // from the event payload.
        status: "online",
        lastSeen: heartbeat.timestamp,

        currentActivity: {
            appName: heartbeat.activity.appName || device.currentActivity?.appName || "",
            windowTitle:
                heartbeat.activity.windowTitle || device.currentActivity?.windowTitle || "",
            startedAt: Number.isNaN(Date.parse(nextStartedAt))
                ? device.currentActivity?.startedAt || new Date(0).toISOString()
                : nextStartedAt,
            idle: heartbeat.idle.isIdle,
        },

        metrics: {
            cpuUsage: heartbeat.metrics.cpuPercent,
            memoryUsage: heartbeat.metrics.memoryPercent,
            diskUsage: heartbeat.metrics.disk.usage,
            networkRx: heartbeat.metrics.network.rxBytesPerSec,
            networkTx: heartbeat.metrics.network.txBytesPerSec,
            uptime: heartbeat.metrics.uptime,
        },
    };
}

/**
 * Merge a single heartbeat event into the devices cache.
 *
 * Guarantees:
 * - never duplicates devices (matches by macAddress, otherwise no-op)
 * - never mutates the previous cache (immutable map/spread throughout)
 * - ignores stale/out-of-order heartbeats (see isHeartbeatNewer)
 * - devices that are NOT the target of this heartbeat keep their exact
 *   previous object reference, so React.memo'd table rows for every
 *   other device skip re-rendering
 * - if nothing actually changes (no match, or heartbeat is stale), the
 *   entire previous cache object is returned unchanged so React Query
 *   doesn't trigger a re-render at all
 */
export function updateDeviceCache(
    queryClient: QueryClient,
    heartbeat: HeartbeatEvent
) {
    if (!heartbeat.macAddress) return;

    queryClient.setQueryData<DevicesResponse>(DEVICES_QUERY_KEY, (old) => {
        if (!old) return old;

        let didUpdate = false;

        const nextDevices = old.data.data.map((device) => {
            if (device.macAddress !== heartbeat.macAddress) {
                return device;
            }

            if (!isHeartbeatNewer(device.lastSeen, heartbeat.timestamp)) {
                return device;
            }

            didUpdate = true;
            return mergeHeartbeatIntoDevice(device, heartbeat);
        });

        if (!didUpdate) return old;

        return {
            ...old,
            data: {
                ...old.data,
                data: nextDevices,
            },
        };
    });
}

/**
 * Sweep the devices cache and flip any device whose last heartbeat is
 * older than `timeoutMs` from "online" to "offline" — without requiring a
 * page refresh, and without relying on the server to explicitly emit an
 * offline event.
 *
 * Same no-op-preserves-reference guarantee as updateDeviceCache: if no
 * device actually needs to transition, the previous cache object (and
 * array, and every device reference within it) is returned unchanged.
 */
export function markStaleDevicesOffline(
    queryClient: QueryClient,
    timeoutMs: number
) {
    const now = Date.now();

    queryClient.setQueryData<DevicesResponse>(DEVICES_QUERY_KEY, (old) => {
        if (!old) return old;

        let didUpdate = false;

        const nextDevices = old.data.data.map((device) => {
            if (device.status !== "online" || !device.lastSeen) {
                return device;
            }

            const lastSeenMs = new Date(device.lastSeen).getTime();
            if (Number.isNaN(lastSeenMs)) return device;

            const isStale = now - lastSeenMs > timeoutMs;
            if (!isStale) return device;

            didUpdate = true;
            return {
                ...device,
                status: "offline" as const,
                currentActivity: device.currentActivity
                    ? {
                        ...device.currentActivity,
                        idle: true,
                    }
                    : device.currentActivity,
            };
        });

        if (!didUpdate) return old;

        return {
            ...old,
            data: {
                ...old.data,
                data: nextDevices,
            },
        };
    });
}
