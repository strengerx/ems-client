import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { socket } from "../services/socket.service";
import { useLiveDeviceStore } from "../store/useLiveDeviceStore";
import type { HeartbeatEvent } from "../types/heartbeat";

export function useHeartbeatSync() {
    const client = useQueryClient();
    useEffect(() => {
        let pending: HeartbeatEvent[] = [];
        let timer: ReturnType<typeof setTimeout> | undefined;
        function flush() {
            clearTimeout(timer);
            timer = undefined;
            useLiveDeviceStore.getState().mergeHeartbeats(pending);
            pending = [];
        }
        function enqueue(event: HeartbeatEvent) {
            if (!useLiveDeviceStore.getState().devices.has(event.id)) return;
            pending.push(event);
            if (pending.length >= 100) flush();
            else timer ??= setTimeout(flush, 100);
        }
        // Socket.IO does not replay missed snapshots. Refresh active REST reports.
        let interrupted = false;
        function markInterrupted() { interrupted = true; }
        function reconcile() {
            if (!interrupted) return;
            interrupted = false;
            void client.invalidateQueries({ queryKey: ["monitoring-status"] });
            void client.invalidateQueries({ queryKey: ["operations","monitoring/operations/fleet"] });
            void client.invalidateQueries({ queryKey: ["operations", "devices"] });
            void client.invalidateQueries({ queryKey: ["operations", "devices/overview"] });
        }
        socket.on("heartbeat:update", enqueue);
        socket.on("disconnect", markInterrupted);
        socket.on("connect_error", markInterrupted);
        socket.on("connect", reconcile);
        return () => {
            clearTimeout(timer);
            socket.off("heartbeat:update", enqueue);
            socket.off("disconnect", markInterrupted);
            socket.off("connect_error", markInterrupted);
            socket.off("connect", reconcile);
        };
    }, [client]);
}
