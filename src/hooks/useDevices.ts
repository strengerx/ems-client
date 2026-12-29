import { useQuery } from "@tanstack/react-query";

import type { ApiResponse } from "../types/api";
import type { IDeviceClientResponse } from "../types/device";
import { fetchDevices } from "../services/device.service";
import { DEVICES_QUERY_KEY } from "../utils/updateDeviceCache";

const useDevices = () => {
    const query = useQuery<ApiResponse<IDeviceClientResponse[]>>({
        queryKey: DEVICES_QUERY_KEY,
        queryFn: fetchDevices,
        staleTime: 5 * 60 * 1000,
        refetchInterval: 60_000,
    });

    const devices = query.data?.data.data ?? [];

    return {
        devices,
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
        // Passed through for a future server-paginated /devices endpoint —
        // currently the API always returns the full list, so these are
        // typically undefined and client-side pagination (usePagination)
        // is what actually drives the table.
        pagination: {
            total: query.data?.data.total,
            page: query.data?.data.page,
            limit: query.data?.data.limit,
        },
    };
};

export default useDevices;
