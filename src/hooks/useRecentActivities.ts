import { useQuery } from "@tanstack/react-query"
import { recentActivities } from "../services/activitiy.service"

const useRecentActivities = () => useQuery({
    queryKey: ["recent-activities"],
    queryFn: recentActivities,
    refetchInterval: 30_000,
    staleTime: 30_000
})

export default useRecentActivities