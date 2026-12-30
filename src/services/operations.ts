import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { authHeaders } from "../utils/authHeader";

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL, timeout: 15000 });
export interface Page<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
}
export interface Overview {
    total: number;
    online: number;
    offline: number;
    unassigned: number;
    activities: number;
    attention: number;
    reporting: number;
    asOf: string;
}

export function useReport<T>(path: string, params: Record<string, string | number | undefined> = {}) {
    return useQuery({
        queryKey: ["operations", path, params],
        queryFn: async ({ signal }) => {
            const response = await api.get<{ data: T }>(path, { ...authHeaders(), params, signal });
            return response.data.data;
        },
        staleTime: 5_000,
        retry: 1,
        refetchInterval: path === "reports" || path === "reports/people" ? false : path === "monitoring" || path === "monitoring/operations/fleet" ? 5_000 : 30_000,
    });
}
