import type { IDeviceClientResponse } from "../types/device";
import type { DeviceStatusFilter } from "../types/device";

export interface DeviceStats {
    total: number;
    online: number;
    offline: number;
}

export function getDeviceStats(devices: IDeviceClientResponse[]): DeviceStats {
    const online = devices.filter((device) => device.status === "online").length;

    return {
        total: devices.length,
        online,
        offline: devices.length - online,
    };
}

export function matchesStatusFilter(
    device: IDeviceClientResponse,
    statusFilter: DeviceStatusFilter
): boolean {
    if (statusFilter === "all") return true;
    return device.status === statusFilter;
}

export function matchesSearchQuery(
    device: IDeviceClientResponse,
    query: string
): boolean {
    if (!query.trim()) return true;

    const needle = query.trim().toLowerCase();

    return (
        device.hostname.toLowerCase().includes(needle) ||
        device.username.toLowerCase().includes(needle) ||
        device.ipAddress.toLowerCase().includes(needle)
    );
}

export function filterDevices(
    devices: IDeviceClientResponse[],
    query: string,
    statusFilter: DeviceStatusFilter
): IDeviceClientResponse[] {
    return devices.filter(
        (device) =>
            matchesSearchQuery(device, query) &&
            matchesStatusFilter(device, statusFilter)
    );
}
