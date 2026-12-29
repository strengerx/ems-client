import { useQuery } from "@tanstack/react-query"
import { fetchActivities } from "../services/activitiy.service"

const useActivities = () => useQuery({
    queryKey: ["activities"],
    queryFn: fetchActivities,
    staleTime: 30 * 1000
})

export default useActivities