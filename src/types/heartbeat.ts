import type { IDeviceClientResponse } from "./device";

// The API emits its persisted snapshot, not the agent's private collector input.
export interface HeartbeatEvent {
    id: string;
    deviceId: string;
    status: IDeviceClientResponse["status"];
    lastSeen: string;
    agentVersion?: string;
    observedMetrics?: IDeviceClientResponse["observedMetrics"];
    storage?: IDeviceClientResponse["storage"];
    metrics?: Partial<IDeviceClientResponse["metrics"]>;
    currentActivity?: IDeviceClientResponse["currentActivity"];
}

export function mergeHeartbeatIntoDevice(device: IDeviceClientResponse, event: HeartbeatEvent) {
    const time = Date.parse(event.lastSeen);
    if (event.id !== device._id || event.deviceId !== device.deviceId ||
        !Number.isFinite(time) || (device.lastSeen && time < Date.parse(device.lastSeen))) return device;
    return {
        ...device,
        status: event.status,
        lastSeen: event.lastSeen,
        agentVersion: event.agentVersion ?? device.agentVersion,
        observedMetrics: event.observedMetrics,
        storage: event.storage === undefined ? device.storage : event.storage,
        metrics: { ...device.metrics, ...event.metrics },
        currentActivity: event.currentActivity === undefined ? device.currentActivity : event.currentActivity,
    };
}
