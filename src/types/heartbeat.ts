import type { IDeviceClientResponse } from "./device";

export interface HeartbeatEvent {
    status: IDeviceClientResponse["status"];
    agentVersion: string;
    timestamp: string;
    id: string;
    deviceId: string | null;
    macAddress: string;
    mac_address?: string;
    device_id?: string | null;
    hostname: string;

    activity: {
        appName: string;
        windowTitle: string;
        path: string;
        pid: number;
        startedAt: number;
    };

    metrics: {
        cpuPercent: number;
        memoryPercent: number;
        disk: {
            usage: number;
        };
        network: {
            rxBytesPerSec: number;
            txBytesPerSec: number;
        };
        uptime: number;
    };

    idle: {
        isIdle: boolean;
        idleMs: number;
        idleSeconds: number;
        idleSince: string;
        lastInputAt: string;
    };
}