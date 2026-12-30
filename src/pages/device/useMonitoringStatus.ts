import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../services/operations";
import { authHeaders } from "../../utils/authHeader";

type Presence = {state:string;online:boolean;lastSeen:string|null;timeoutMs:number;checkedAt:string};
export type Snapshot = {id:string;presence:Presence;visibility:string|null;collection:string;authorization:string;delivery:string;app:string|null;until:string|null};

export function useMonitoringStatus(ids:string[]) {
    const key=ids.join(",");
    const [now,tick]=useState(Date.now);
    useEffect(()=>{
        const refresh=()=>tick(Date.now());
        const timer=setInterval(refresh,1000);
        document.addEventListener("visibilitychange",refresh);
        return ()=>{clearInterval(timer);document.removeEventListener("visibilitychange",refresh);};
    },[]);
    const result=useQuery({
        queryKey:["monitoring-status",key],enabled:!!key,
        queryFn:async ({signal})=>{
            const requestedAt=Date.now();
            const response=await api.get<{data:Snapshot[]}>("monitoring/status",{
                ...authHeaders(),params:{ids:key},signal,timeout:5000,
            });
            return {requestedAt,rows:response.data.data};
        },
        refetchInterval:5000,retry:false,gcTime:0,
    });
    const age=Math.max(0,now-(result.data?.requestedAt??now));
    const unavailable=result.isError || result.isPaused || age>15000;
    const rows=new Map<string,Snapshot>();
    if (!unavailable) for (const row of result.data?.rows??[]) {
        const p=row.presence;
        if (!p) continue;
        // Anchor deadlines to server time; a mis-set browser clock must not extend visibility.
        const serverNow=Date.parse(p.checkedAt)+age;
        const timedOut=p.online && serverNow>Date.parse(p.lastSeen??"")+p.timeoutMs;
        const expired=row.until && serverNow>=Date.parse(row.until);
        rows.set(row.id,timedOut || expired ? {...row,
            presence:timedOut?{...p,state:"Heartbeat timed out",online:false}:p,
            visibility:timedOut?"Heartbeat timed out":"Waiting for a fresh activity sample",
            app:null,until:null,authorization:"Waiting",collection:"Not reporting",delivery:"Unknown",
        }:row);
    }
    return {rows,unavailable,refresh:()=>key?result.refetch():undefined,fetching:result.isFetching};
}
