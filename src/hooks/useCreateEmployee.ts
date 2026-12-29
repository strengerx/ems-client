import { useQueryClient, useMutation } from "@tanstack/react-query"
import { createEmployee } from "../services/employee.service";

const useCreateEmployee = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: createEmployee,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["operations","employees"]
            })
        }
    })
}

export default useCreateEmployee