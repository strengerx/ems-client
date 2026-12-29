import { useCallback, useEffect, useState } from "react";

import { useSocket } from "../sockets/useSocket";
import type { HeartbeatEvent } from "../types/heartbeat";

/**
 * Device-domain socket layer.
 *
 * Responsibilities (scoped to the Device feature):
 * - report live connection status (so the UI can show "reconnecting")
 * - provide a typed, single subscription point for device-related socket
 *   events ("heartbeat:update" today; "device:created" / "device:removed"
 *   etc. can be added here later without touching any component)
 *
 * NOT responsible for: opening/closing the underlying connection. That is
 * intentionally owned once, app-wide, by DashboardLayout — the socket
 * carries an auth handshake and is shared by other features, so a
 * page-scoped hook connecting/disconnecting it would cause reconnect
 * churn every time the user navigates to/away from the Devices page.
 */
export function useDeviceSocket() {
    const { socket, on } = useSocket();
    const [isConnected, setIsConnected] = useState(socket.connected);

    useEffect(() => {
        const handleConnect = () => setIsConnected(true);
        const handleDisconnect = () => setIsConnected(false);

        socket.on("connect", handleConnect);
        socket.on("disconnect", handleDisconnect);

        return () => {
            socket.off("connect", handleConnect);
            socket.off("disconnect", handleDisconnect);
        };
    }, [socket]);

    const subscribeToHeartbeat = useCallback(
        (handler: (event: HeartbeatEvent) => void) =>
            on<HeartbeatEvent>("heartbeat:update", handler),
        [on]
    );

    return { isConnected, subscribeToHeartbeat };
}
