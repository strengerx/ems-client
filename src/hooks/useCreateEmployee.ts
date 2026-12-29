import { useQueryClient, useMutation } from "@tanstack/react-query"
import { createEmployee } from "../services/employee.service";

const useCreateEmployee = () => {
    const queryClinet = useQueryClient();
    return useMutation({
        mutationFn: createEmployee,
        onSuccess: () => {
            queryClinet.invalidateQueries({
                queryKey: ["employees"]
            })
        },
        onError: (error) => {
            console.log(error);
        }
    })
}

export default useCreateEmployee