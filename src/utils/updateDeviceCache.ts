import type { QueryClient } from "@tanstack/react-query";

import type { ApiResponse } from "../types/api";
import type { IDeviceClientResponse } from "../types/device";
import { mergeHeartbeatIntoDevice, type HeartbeatEvent } from "../types/heartbeat.ts";

export const DEVICES_QUERY_KEY = ["devices"] as const;

type DevicesResponse = ApiResponse<IDeviceClientResponse[]>;

export function updateDeviceCache(
    queryClient: QueryClient,
    heartbeat: HeartbeatEvent
) {

    queryClient.setQueryData<DevicesResponse>(DEVICES_QUERY_KEY, (old) => {
        if (!old) return old;

        let didUpdate = false;

        const nextDevices = old.data.data.map((device) => {
            const next = mergeHeartbeatIntoDevice(device, heartbeat);
            if (next !== device) didUpdate = true;
            return next;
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
