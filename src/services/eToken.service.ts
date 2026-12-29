import axios from "axios";
import { authHeaders } from "../utils/authHeader";

const API_URL = import.meta.env.VITE_API_URL;

export interface EToken {
    enrollmentToken: string;
}

export interface ETokenApiResponse<T> {
    status: string;
    message: string;
    code: null;
    data: T
    errors: Error | null,
    meta: {
        timestamp: string
    }
}

export const generateEToken = async (): Promise<ETokenApiResponse<EToken>> => {
    try {
        const { data } = await axios.post(
            `${API_URL}/enrollment/token`, {},
            authHeaders(),
        );

        return data;
    } catch (error) {
        console.error("Failed to fetch employees", error);
        throw error;
    }
}