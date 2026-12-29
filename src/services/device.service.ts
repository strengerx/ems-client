import axios from "axios";
import type { ApiResponse } from "../types/api";
import type { IDeviceClientResponse } from "../types/device";
import { authHeaders } from "../utils/authHeader";

const API_URL = import.meta.env.VITE_API_URL

export const fetchDevices = async (): Promise<ApiResponse<IDeviceClientResponse[]>> => {
    try {
        const { data } = await axios.get<ApiResponse<IDeviceClientResponse[]>>(
            `${API_URL}/devices`,
            authHeaders(),
        );

        return data;
    } catch (error) {
        console.error("Failed to fetch employees", error);
        throw error;
    }
};