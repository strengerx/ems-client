import { create } from "zustand";
import type { IDeviceClientResponse } from "../types/device";
import { mergeHeartbeatIntoDevice, type HeartbeatEvent } from "../types/heartbeat.ts";

export const LIVE_HEARTBEAT_THRESHOLD_MS = 30_000;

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
    mergeHeartbeats: (events: HeartbeatEvent[]) => void;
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

export const useLiveDeviceStore = create<LiveDeviceStore>((set, get) => ({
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

            for (const incoming of devices) {
                const existing = state.devices.get(incoming._id);

                if (!existing) {
                    map.set(incoming._id, incoming);
                    didUpdate = true;
                    continue;
                }

                const shouldKeepLiveFields = Date.parse(existing.lastSeen ?? "") > Date.parse(incoming.lastSeen ?? "") && hasFreshHeartbeat(
                    state.heartbeatReceivedAtById,
                    incoming._id,
                    now
                );

                const next = shouldKeepLiveFields
                    ? {
                        ...incoming,
                        agentVersion: existing.agentVersion,
                        status: existing.status,
                        lastSeen: existing.lastSeen,
                        currentActivity: existing.currentActivity,
                        metrics: existing.metrics,
                        observedMetrics: existing.observedMetrics,
                        storage: existing.storage,
                    }
                    : { ...existing, ...incoming };

                map.set(incoming._id, next);
                if (next !== existing) didUpdate = true;

            }

            if (!didUpdate) return state;
            const times = new Map(state.heartbeatReceivedAtById);
            for (const id of times.keys()) if (!map.has(id)) times.delete(id);
            return { devices: map, deviceList: toDeviceList(map), heartbeatReceivedAtById: times };
        }),

    mergeHeartbeat: (heartbeat) => get().mergeHeartbeats([heartbeat]),

    mergeHeartbeats: (events) =>
        set((state) => {
            let devices = state.devices;
            let times = state.heartbeatReceivedAtById;
            const now = Date.now();
            for (const event of events) {
                const existing = devices.get(event.id);
                if (!existing) continue;
                const next = mergeHeartbeatIntoDevice(existing, event);
                if (next === existing) continue;
                if (devices === state.devices) {
                    devices = new Map(devices);
                    times = new Map(times);
                }
                devices.set(event.id, next);
                times.set(event.id, now);
            }
            return devices === state.devices ? state : {
                devices, deviceList: toDeviceList(devices), heartbeatReceivedAtById: times,
            };
        }),

    markStaleDevicesOffline: (timeoutMs = LIVE_HEARTBEAT_THRESHOLD_MS) =>
        set((state) => {
            const now = Date.now();
            let didUpdate = false;
            const map = new Map(state.devices);

            for (const [deviceId, device] of state.devices) {
                const heartbeatReceivedAt = state.heartbeatReceivedAtById.get(deviceId);
                const lastLiveAt = heartbeatReceivedAt || Date.parse(device.lastSeen ?? "");
                const isStale = Boolean(lastLiveAt && now - lastLiveAt > timeoutMs);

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

            }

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
