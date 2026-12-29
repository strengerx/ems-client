import { create } from "zustand";
import { type IDeviceClientResponse } from "../types/device";
import type { HeartbeatEvent } from "../types/heartbeat";

export const LIVE_HEARTBEAT_THRESHOLD_MS = 30_000;

const logDebug = (...args: unknown[]) => {
    console.log("[live-device-debug]", ...args);
};

const parseTime = (value: string | null | undefined) => {
    if (!value) return 0;
    const time = new Date(value).getTime();
    return Number.isNaN(time) ? 0 : time;
};

const isHeartbeatNewer = (
    currentLastSeen: string | null,
    incomingTimestamp: string
) => {
    const current = parseTime(currentLastSeen);
    const incoming = parseTime(incomingTimestamp);

    if (!current || !incoming) return true;
    return incoming >= current;
};

const mergeHeartbeatIntoDevice = (
    device: IDeviceClientResponse,
    heartbeat: HeartbeatEvent
): IDeviceClientResponse => {
    const startedAt = new Date(heartbeat.activity.startedAt);

    return {
        ...device,
        agentVersion: heartbeat.agentVersion || device.agentVersion,
        hostname: heartbeat.hostname || device.hostname,
        status: "online",
        lastSeen: heartbeat.timestamp,
        currentActivity: {
            appName: heartbeat.activity.appName || device.currentActivity?.appName || "",
            windowTitle:
                heartbeat.activity.windowTitle || device.currentActivity?.windowTitle || "",
            startedAt: Number.isNaN(startedAt.getTime())
                ? device.currentActivity?.startedAt || new Date(0).toISOString()
                : startedAt.toISOString(),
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
};

const getHeartbeatIdentity = (heartbeat: HeartbeatEvent) => {
    const deviceId = heartbeat.deviceId || heartbeat.device_id || null;
    const macAddress = heartbeat.macAddress || heartbeat.mac_address || "";
    return { deviceId, macAddress };
};

const getHeartbeatDeviceKey = (
    devices: Map<string, IDeviceClientResponse>,
    heartbeat: HeartbeatEvent
) => {
    const { deviceId, macAddress } = getHeartbeatIdentity(heartbeat);

    if (deviceId && devices.has(deviceId)) {
        return deviceId;
    }

    for (const [key, device] of devices) {
        if (device.deviceId === deviceId || device.macAddress === macAddress) {
            return key;
        }
    }

    return null;
};

const hasFreshHeartbeat = (
    heartbeatReceivedAtById: Map<string, number>,
    deviceId: string,
    now: number
) => {
    const receivedAt = heartbeatReceivedAtById.get(deviceId);
    return Boolean(receivedAt && now - receivedAt <= LIVE_HEARTBEAT_THRESHOLD_MS);
};

interface LiveDeviceStore {
    devices: Map<string, IDeviceClientResponse>;
    deviceList: IDeviceClientResponse[];
    heartbeatReceivedAtById: Map<string, number>;
    initialize: (devices: IDeviceClientResponse[]) => void;
    mergeSnapshot: (devices: IDeviceClientResponse[]) => void;
    mergeHeartbeat: (heartbeat: HeartbeatEvent) => void;
    markStaleDevicesOffline: (timeoutMs?: number) => void;
    updateDevice: (
        _id: string,
        update: Partial<IDeviceClientResponse>
    ) => void;
    removeDevice: (_id: string) => void;
    clear: () => void;
}

const toDeviceMap = (devices: IDeviceClientResponse[]) => {
    const map = new Map<string, IDeviceClientResponse>();
    for (const device of devices) {
        map.set(device._id, device);
    }
    return map;
};

const toDeviceList = (devices: Map<string, IDeviceClientResponse>) =>
    Array.from(devices.values());

export const useLiveDeviceStore = create<LiveDeviceStore>((set) => ({
    devices: new Map(),
    deviceList: [],
    heartbeatReceivedAtById: new Map(),

    initialize: (devices) => {
        const map = toDeviceMap(devices);
        set({
            devices: map,
            deviceList: toDeviceList(map),
            heartbeatReceivedAtById: new Map(),
        });
    },

    mergeSnapshot: (devices) =>
        set((state) => {
            const now = Date.now();
            const map = new Map<string, IDeviceClientResponse>();
            let didUpdate = state.devices.size !== devices.length;

            logDebug("mergeSnapshot:start", {
                incomingCount: devices.length,
                existingCount: state.devices.size,
                heartbeatMapSize: state.heartbeatReceivedAtById.size,
            });

            for (const incoming of devices) {
                const existing = state.devices.get(incoming._id);

                if (!existing) {
                    logDebug("mergeSnapshot:device-not-found", {
                        incomingId: incoming._id,
                        incomingStatus: incoming.status,
                        incomingLastSeen: incoming.lastSeen,
                    });
                    map.set(incoming._id, incoming);
                    didUpdate = true;
                    continue;
                }

                const shouldKeepLiveFields = hasFreshHeartbeat(
                    state.heartbeatReceivedAtById,
                    incoming._id,
                    now
                );

                logDebug("mergeSnapshot:device-check", {
                    incomingId: incoming._id,
                    existingFound: true,
                    shouldKeepLiveFields,
                    heartbeatReceivedAt: state.heartbeatReceivedAtById.get(incoming._id),
                    previousStatus: existing.status,
                    incomingStatus: incoming.status,
                    previousActivity: existing.currentActivity?.appName,
                    incomingActivity: incoming.currentActivity?.appName,
                    previousLastSeen: existing.lastSeen,
                    incomingLastSeen: incoming.lastSeen,
                });

                const next = shouldKeepLiveFields
                    ? {
                        ...incoming,
                        agentVersion: existing.agentVersion,
                        status: existing.status,
                        lastSeen: existing.lastSeen,
                        currentActivity: existing.currentActivity,
                        metrics: existing.metrics,
                    }
                    : { ...existing, ...incoming };

                map.set(incoming._id, next);
                if (next !== existing) didUpdate = true;

                logDebug("mergeSnapshot:device-result", {
                    incomingId: incoming._id,
                    prevStatus: existing.status,
                    nextStatus: next.status,
                    prevActivity: existing.currentActivity?.appName,
                    nextActivity: next.currentActivity?.appName,
                    prevLastSeen: existing.lastSeen,
                    nextLastSeen: next.lastSeen,
                });
            }

            logDebug("mergeSnapshot:end", {
                didUpdate,
                finalCount: map.size,
            });

            return didUpdate ? { devices: map, deviceList: toDeviceList(map) } : state;
        }),

    mergeHeartbeat: (heartbeat) =>
        set((state) => {
            const { deviceId, macAddress } = getHeartbeatIdentity(heartbeat);

            if (!macAddress && !deviceId) {
                logDebug("mergeHeartbeat:missing-identity", { heartbeatId: heartbeat.id });
                return state;
            }

            logDebug("mergeHeartbeat:received", {
                heartbeatId: heartbeat.id,
                deviceId,
                macAddress,
                timestamp: heartbeat.timestamp,
                activity: heartbeat.activity?.appName,
            });

            const deviceKey = getHeartbeatDeviceKey(state.devices, heartbeat);
            if (!deviceKey) {
                logDebug("mergeHeartbeat:not-found", {
                    deviceId,
                    macAddress,
                    knownDeviceKeys: Array.from(state.devices.keys()),
                });
                return state;
            }

            const existing = state.devices.get(deviceKey);
            const isNewer = existing ? isHeartbeatNewer(existing.lastSeen, heartbeat.timestamp) : true;

            logDebug("mergeHeartbeat:device-check", {
                deviceKey,
                existingFound: Boolean(existing),
                existingLastSeen: existing?.lastSeen,
                incomingTimestamp: heartbeat.timestamp,
                isNewer,
                previousStatus: existing?.status,
            });

            if (!existing || !isNewer) {
                return state;
            }

            const nextDevice = mergeHeartbeatIntoDevice(existing, heartbeat);
            const map = new Map(state.devices);
            map.set(deviceKey, nextDevice);

            const heartbeatReceivedAtById = new Map(state.heartbeatReceivedAtById);
            const receivedAt = Date.now();
            heartbeatReceivedAtById.set(deviceKey, receivedAt);

            logDebug("mergeHeartbeat:applied", {
                deviceKey,
                prevStatus: existing.status,
                nextStatus: nextDevice.status,
                prevActivity: existing.currentActivity?.appName,
                nextActivity: nextDevice.currentActivity?.appName,
                prevLastSeen: existing.lastSeen,
                nextLastSeen: nextDevice.lastSeen,
                heartbeatReceivedAt: receivedAt,
            });

            return {
                devices: map,
                deviceList: toDeviceList(map),
                heartbeatReceivedAtById,
            };
        }),

    markStaleDevicesOffline: (timeoutMs = LIVE_HEARTBEAT_THRESHOLD_MS) =>
        set((state) => {
            const now = Date.now();
            let didUpdate = false;
            const map = new Map(state.devices);

            logDebug("markStaleDevicesOffline:start", {
                deviceCount: state.devices.size,
                timeoutMs,
            });

            for (const [deviceId, device] of state.devices) {
                const heartbeatReceivedAt = state.heartbeatReceivedAtById.get(deviceId);
                const lastLiveAt = heartbeatReceivedAt || parseTime(device.lastSeen);
                const isStale = Boolean(lastLiveAt && now - lastLiveAt > timeoutMs);

                logDebug("markStaleDevicesOffline:check", {
                    deviceId,
                    currentStatus: device.status,
                    lastSeen: device.lastSeen,
                    heartbeatReceivedAt,
                    lastLiveAt,
                    isStale,
                });

                if (device.status !== "online" || !lastLiveAt || !isStale) {
                    continue;
                }

                didUpdate = true;
                map.set(deviceId, {
                    ...device,
                    status: "offline",
                    currentActivity: device.currentActivity
                        ? { ...device.currentActivity, idle: true }
                        : device.currentActivity,
                });

                logDebug("markStaleDevicesOffline:marking-offline", {
                    deviceId,
                    lastLiveAt,
                    now,
                    ageMs: now - lastLiveAt,
                });
            }

            logDebug("markStaleDevicesOffline:end", {
                didUpdate,
                finalCount: map.size,
            });

            return didUpdate ? { devices: map, deviceList: toDeviceList(map) } : state;
        }),

    updateDevice: (_id, update) =>
        set((state) => {
            const existing = state.devices.get(_id);
            if (!existing) return state;
            const map = new Map(state.devices);
            map.set(_id, { ...existing, ...update, });
            return { devices: map, deviceList: toDeviceList(map) };
        }),

    removeDevice: (_id) =>
        set((state) => {
            const map = new Map(state.devices);
            const heartbeatReceivedAtById = new Map(state.heartbeatReceivedAtById);
            map.delete(_id);
            heartbeatReceivedAtById.delete(_id);
            return {
                devices: map,
                deviceList: toDeviceList(map),
                heartbeatReceivedAtById,
            };
        }),

    clear: () =>
        set({
            devices: new Map(),
            deviceList: [],
            heartbeatReceivedAtById: new Map(),
        }),
}));
