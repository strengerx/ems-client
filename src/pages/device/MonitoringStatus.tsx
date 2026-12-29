import { useEffect, useState } from "react";
import type { Snapshot } from "./useMonitoringStatus";

export default function MonitoringStatus({snapshot:s}:{snapshot?:Snapshot}) {
    const [expired,setExpired]=useState("");
    const until=s?.until;
    useEffect(()=>{
        if (!until) return;
        const timer=setTimeout(()=>setExpired(until),Math.max(0,Date.parse(until)-Date.now()));
        return ()=>clearTimeout(timer);
    },[until]);
    if (!s || (until && expired===until)) return <span className="muted">Status unavailable</span>;
    return <div className="text-xs min-w-48 space-y-1">
        {s.app && <strong className="block text-sm text-teal-700 dark:text-teal-300 break-all">{s.app}</strong>}
        <p>Collection: {s.collection}</p>
        <p>Authorization: {s.authorization}</p>
        <p>Delivery: {s.delivery}</p>
    </div>;
}
