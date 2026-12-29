import { useQuery } from "@tanstack/react-query"
import { recentActivities } from "../services/activitiy.service"

const useRecentActivities = () => useQuery({
    queryKey: ["recent-activities"],
    queryFn: recentActivities,
    staleTime: 30 * 1000
})

export default useRecentActivities