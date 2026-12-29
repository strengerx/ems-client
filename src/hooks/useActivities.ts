import { useQuery } from "@tanstack/react-query"
import { fetchActivities } from "../services/activitiy.service"

const useActivities = () => useQuery({
    queryKey: ["activities"],
    queryFn: fetchActivities,
    refetchInterval: 30_000,
    staleTime: 30_000
})

export default useActivities