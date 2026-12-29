import { useEffect } from "react";

import { useLiveDeviceStore } from "../store/useLiveDeviceStore";
import { useDeviceSocket } from "./useDeviceSocket";

/**
 * Subscribes once to "heartbeat:update" (via the device-domain socket
 * layer) and merges each event into the live device store.
 * Single responsibility: heartbeat -> live-store merge. Offline-timeout
 * detection lives separately in useDeviceOfflineWatch, since it's a
 * different concern (absence of events, not an event itself).
 */
export function useHeartbeatSync() {
    const { subscribeToHeartbeat } = useDeviceSocket();
    const mergeHeartbeat = useLiveDeviceStore((state) => state.mergeHeartbeat);

    useEffect(() => {
        const unsubscribe = subscribeToHeartbeat((heartbeat) => {
            mergeHeartbeat(heartbeat);
            console.log(Date.now());
        });

        return () => {
            try {
                unsubscribe();
            } catch {
                // noop
            }
        };
    }, [subscribeToHeartbeat, mergeHeartbeat]);
}
