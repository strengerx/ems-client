import axios from "axios";
import type { ApiResponse } from "../types/api";
import type { Employee } from "../types/employee";
import { authHeaders } from "../utils/authHeader";

export interface IEmployeePayload {
    _id: string;
    name: string;
    email: string;
    role: "employee" | "admin" | string;
}

export interface IAuthData {
    token: string;
    employee: IEmployeePayload;
}

export interface IApiResponse<T> {
    status: "success" | "error" | string;
    message: string;
    code: string | null;
    data: T;
    errors: null;
    meta: {
        timestamp: string;
    };
}

export interface IEmployeeInfo {
    name: string,
    email: string,
    password: string,
    role?: "employee" | "admin" | string
}

const API_URL = import.meta.env.VITE_API_URL;

export const fetchEmployees = async (): Promise<ApiResponse<Employee[]>> => {
    try {
        const { data } = await axios.get<ApiResponse<Employee[]>>(
            `${API_URL}/employees`,
            authHeaders(),
        );

        return data;
    } catch (error) {
        console.error("Failed to fetch employees", error);
        throw error;
    }
};

export const createEmployee = async ({ employeeInfo, accesstoken }: { employeeInfo: IEmployeeInfo, accesstoken: string | null }): Promise<IApiResponse<IAuthData>> => {
    try {
        const { data } = await axios.post<IApiResponse<IAuthData>>(
            `${API_URL}/employees`, employeeInfo, {
            headers: {
                Authorization: `Bearer ${accesstoken}`
            }
        }
        );

        return data;
    } catch (error) {
        console.error("Failed to fetch employees", error);
        throw error;
    }
};
