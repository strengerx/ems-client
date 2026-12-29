import { api } from "./operations";
import type { ApiResponse } from "../types/api";
import type { Employee } from "../types/employee";
import { authHeaders } from "../utils/authHeader";

export interface IEmployeeInfo {
    name: string,
    email: string,
    password: string,
    role?: "employee" | "admin" | string
}


export async function fetchEmployees() {
    const { data } = await api.get<ApiResponse<Employee[]>>("employees", authHeaders());
    return data;
}

export async function createEmployee(employeeInfo: IEmployeeInfo) {
    const { data } = await api.post<{ data: Employee }>("employees", employeeInfo, authHeaders());
    return data.data;
}
