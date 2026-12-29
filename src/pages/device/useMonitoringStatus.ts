import { useQuery } from "@tanstack/react-query";
import { api } from "../../services/operations";
import { authHeaders } from "../../utils/authHeader";

export type Snapshot = {id:string;collection:string;authorization:string;delivery:string;app:string|null;until:string|null};

export function useMonitoringStatus(ids:string[]) {
    const key=ids.join(",");
    const result=useQuery({
        queryKey:["monitoring-status",key],enabled:!!key,
        queryFn:async ({signal})=>{
            const response=await api.get<{data:Snapshot[]}>("monitoring/status",{
                ...authHeaders(),params:{ids:key},signal,timeout:5000,
            });
            return response.data.data;
        },
        refetchInterval:5000,retry:false,gcTime:0,
    });
    return new Map((result.isError?[]:result.data??[]).map(row=>[row.id,row]));
}
