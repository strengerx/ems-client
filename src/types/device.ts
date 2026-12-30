export type DeviceStatusFilter = "all" | "online" | "offline";

export interface IDeviceClientResponse {
    _id: string;
    employeeId?: string | null;
    employeeName?: string | null;
    observedMetrics?: { cpu?: number | null; memory?: number | null };
    storage?: { pending?: number; held?: number; paused: boolean; reason?: string | null;
        unverifiedReceipt?: boolean; lastAcceptedUploadAt?: string;
        bulkEnabled: boolean; metricsUnavailable: boolean; oldestPendingAgeMs?: number } | null;

    // Device
    deviceId: string;
    hostname?: string;
    username?: string;
    ipAddress?: string;
    macAddress?: string;
    operatingSystem: string;
    agentVersion: string;

    // Status
    status: "online" | "offline";
    isActive: boolean;
    lastSeen: string | null;
    registeredAt: string;

    // Hardware
    cpu: {
        manufacturer: string;
        brand: string;
        speed: string;
        cores: number;
    };

    memory: {
        total: number;
        free: number;
    };

    disks: {
        _id: string;
        name: string;
        type: string;
        size: number;
        used: number;
        available: number;
    }[];

    networks: {
        _id: string;
        interface: string;
        ipv4: string;
        ipv6: string;
        mac: string;
    }[];

    operatingSystemStructured: {
        platform: string;
        distro: string;
        release: string;
        arch: string;
    };

    // Live Activity
    currentActivity: {
        appName: string;
        windowTitle: string;
        startedAt: string;
        idle: boolean;
    } | null;

    // Live Metrics
    metrics: {
        cpuUsage: number;
        memoryUsage: number;
        diskUsage: number;
        networkRx: number;
        networkTx: number;
        uptime: number;
    };

    // Legacy System Info
    systemInfo: {
        cpu: string;
        disk: string;
        memory: string;
        network: string;
        os: string;
    };

    // Timestamps
    createdAt: string;
    updatedAt: string;
}