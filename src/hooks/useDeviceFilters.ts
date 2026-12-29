import { useMemo, useState } from "react";

import type { IDeviceClientResponse, DeviceStatusFilter } from "../types/device";
import { filterDevices } from "../utils/deviceMapper";

export function useDeviceFilters(devices: IDeviceClientResponse[]) {
    const [query, setQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<DeviceStatusFilter>("all");

    const filteredDevices = useMemo(
        () => filterDevices(devices, query, statusFilter),
        [devices, query, statusFilter]
    );

    console.log("[live-device-debug] useDeviceFilters:filtered", {
        deviceCount: devices.length,
        query,
        statusFilter,
        filteredCount: filteredDevices.length,
    });

    return {
        query,
        setQuery,
        statusFilter,
        setStatusFilter,
        filteredDevices,
    };
}
