import { useQuery } from "@tanstack/react-query";
import { fetchEmployees } from "../services/employee.service";
import type { ApiResponse } from "../types/api";
import type { Employee } from "../types/employee";

const useEmployee = () =>
    useQuery<ApiResponse<Employee[]>>({
        queryKey: ["employees"],
        queryFn: fetchEmployees,
        staleTime: 5 * 60 * 1000,
    });

export default useEmployee;