import { useCallback } from "react";
import { socket } from "../services/socket.service";

export function useSocket() {
    const emit = useCallback(
        <T = unknown>(event: string, payload?: T) => {
            socket.emit(event, payload);
        },
        []
    );

    const on = useCallback(
        <T = unknown>(
            event: string,
            handler: (data: T) => void
        ) => {
            socket.on(event, handler);
            return () => socket.off(event, handler);
        },
        []
    );

    return { socket, emit, on, };
}