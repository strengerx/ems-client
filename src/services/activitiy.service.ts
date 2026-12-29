import axios from "axios";
import type { ApiResponse } from "../types/api";
import type { IActivitiesClientResponse } from "../types/activities";
import { authHeaders } from "../utils/authHeader";

const API_URL = import.meta.env.VITE_API_URL

export const fetchActivities = async (): Promise<ApiResponse<IActivitiesClientResponse[]>> => {
    try {
        const { data } = await axios.get<ApiResponse<IActivitiesClientResponse[]>>(
            `${API_URL}/activities`,
            authHeaders(),
        );

        return data;
    } catch (error) {
        console.error("Failed to fetch employees", error);
        throw error;
    }
};

export const recentActivities = async (): Promise<ApiResponse<IActivitiesClientResponse[]>> => {
    try {
        const { data } = await axios.get<ApiResponse<IActivitiesClientResponse[]>>(
            `${API_URL}/activities/recent`,
            authHeaders(),
        );

        return data;
    } catch (error) {
        console.error("Failed to fetch employees", error);
        throw error;
    }
};