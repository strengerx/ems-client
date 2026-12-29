import { useEffect } from "react";

import { useLiveDeviceStore } from "../store/useLiveDeviceStore";

/** How often we re-check the live store for stale devices. */
const SWEEP_INTERVAL_MS = 5_000;

/**
 * How long a device can go without a heartbeat before it's considered
 * offline. This is intentionally larger than the heartbeat cadence so a
 * short network hiccup does not cause the UI to flap between online/offline.
 */
const DEFAULT_OFFLINE_TIMEOUT_MS = 30_000;

export function useDeviceOfflineWatch(
    timeoutMs: number = DEFAULT_OFFLINE_TIMEOUT_MS
) {
    const markStaleDevicesOffline = useLiveDeviceStore(
        (state) => state.markStaleDevicesOffline
    );

    useEffect(() => {
        const interval = setInterval(() => {
            markStaleDevicesOffline(timeoutMs);
        }, SWEEP_INTERVAL_MS);

        return () => clearInterval(interval);
    }, [markStaleDevicesOffline, timeoutMs]);
}
