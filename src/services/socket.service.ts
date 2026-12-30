import { browserKey } from "../utils/authHeader";
import useAuthStore from "../store/authStore";
import { io } from "socket.io-client";

/**
 * App-wide Socket.IO singleton.
 *
 * This connection is intentionally shared across the whole app (not owned by
 * any single page/feature) because it authenticates once per session and is
 * consumed by multiple domains (devices today, activities/live-monitor
 * later). Feature-level hooks (e.g. useDeviceSocket) subscribe to events on
 * top of this shared instance — they never call connect()/disconnect()
 * themselves, which is what prevents reconnect storms when a user navigates
 * in and out of a page.
 */
export const socket = io(import.meta.env.VITE_SOCKETIO_URI, {
    autoConnect: false,
    // Keep retries spread across the fleet after a gateway or API outage.
    reconnectionDelay: 1000,
    reconnectionDelayMax: 15000,
    randomizationFactor: 0.75,
});

socket.on("connect", () => {
    console.log("Connected:", socket.id);
});

socket.on("disconnect", (reason) => {
    if (reason === "io server disconnect" && currentToken === "Bearer " + useAuthStore.getState().accessToken) {
        useAuthStore.getState().logout();
    }
});

socket.on("connect_error", (err) => {
    console.error("Connection failed:", err.message);
});

let currentToken: string | null = null;

export function connectSocket(token: string) {
    // Don't reconnect if already connected with the same token
    if (socket.connected && currentToken === token) {
        return;
    }

    currentToken = token;
    socket.auth = { token, browser:browserKey() };

    // Reconnect if authentication changed
    if (socket.connected) {
        socket.disconnect();
    }

    socket.connect();
}

export function disconnectSocket() {
    currentToken = null;
    socket.disconnect();
}

export function isSocketConnected(): boolean {
    return socket.connected;
}
