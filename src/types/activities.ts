interface Device {
    _id: string;
    deviceId: string;
    hostname: string,
    status: "online" | "offline" | string;
    lastSeen: string | null;
    username: string;
    ipAddress: string | null;

}

export interface IActivitiesClientResponse {
    _id: string;
    deviceId: string;
    employeeId?: string | null;
    appName?: string | null;
    windowTitle?: string | null;
    startedAt: string;
    endedAt?: string | null;
    duration?: number;
    action?: string;
    description?: string;
    details?: Record<string, unknown>;
    createdAt: string;
    updatedAt: string;
    device?: Device | null
}