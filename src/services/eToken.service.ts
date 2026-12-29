import { api } from "./operations";
import { authHeaders } from "../utils/authHeader";


export interface EToken {
    enrollmentToken: string;
    expiresAt: string;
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
    const { data } = await api.post("enrollment/token", {}, authHeaders());
    return data;
};
