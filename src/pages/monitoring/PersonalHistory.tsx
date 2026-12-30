import { organizationZone, tableTime, duration } from "../../utils/dateTime";
import { useState } from "react";
import { Refresh, Status } from "../../components/Operations";
import { useReport } from "../../services/operations";

export type Assignment = {
    id:string; deviceId:string; hostname?:string; state:string; local:string|null;
    granted:boolean; reason:string|null; observing:boolean; delivery:boolean; storagePaused:boolean;
};

export function Activation({device:d}:{device:Assignment}) {
    const steps = [
        [d.state==="joined","Dashboard consent","Review the policy below and join only if you agree."],
        [!!d.local,"Agent connected","Start the updated Windows agent and wait for a heartbeat."],
        [!!d.local && !["paused","declined","not-joined","no-policy","expired"].includes(d.local),
            "Local participation",d.local==="paused"?"Choose Resume in the tray.":"Open the EMS tray icon to review and join."],
        [d.granted,"Authorization",d.reason || "Wait for the next heartbeat. Check the policy hours in "+organizationZone+"."],
        [d.delivery && !d.storagePaused,"Delivery configured",d.storagePaused?"Resolve the device storage warning.":"Check the agent delivery switch and restart."],
        [d.observing,"Approved application in use","Only foreground apps allowed by the current policy appear."],
    ] as const;
    return <details open={!d.granted} className="text-sm">
        <summary className="cursor-pointer font-semibold">Activation checklist</summary>
        <ol className="mt-2 space-y-2">{steps.map(([ok,title,hint])=>
            <li key={title}><strong className={ok?"text-teal-700 dark:text-teal-300":""}>
                {ok?"Done":"Pending"} · {title}</strong>{!ok && <p className="muted">{hint}</p>}</li>)}</ol>
    </details>;
}

type Entry={_id:string;deviceId:string;appName:string;startedAt:string;endedAt:string;duration:number};
export function PersonalHistory() {
    const [pages,setPages]=useState<string[]>([]);
    const before=pages.at(-1);
    const query=useReport<{items:Entry[];next:string|null}>("monitoring/history",{before});
    const next=query.data?.next;
    return <section className="panel p-5 space-y-3">
        <div className="flex flex-wrap justify-between gap-2"><h2>My activity history</h2><Refresh query={query}/></div>
        <p className="muted">Your delivered intervals, newest receipts first. Times are in {organizationZone}. Pausing does not delete history.</p>
        <Status query={query}/>
        {query.data && (query.data.items.length===0?<p>No delivered intervals.</p>:
            <ul className="divide-y divide-slate-400/20">{query.data.items.map(row=>
                <li key={row._id} className="py-3 break-all">
                    <strong>{row.appName}</strong> · {duration(row.duration*1000)}
                    <p className="text-sm">{tableTime(row.startedAt)} – {tableTime(row.endedAt)}</p>
                    <p className="muted font-mono">Device · {row.deviceId}</p>
                </li>)}</ul>)}
        <div className="flex gap-2">
            <button className="control" disabled={!pages.length} onClick={()=>setPages(pages.slice(0,-1))}>Newer</button>
            <button className="control" disabled={!next} onClick={()=>next && setPages([...pages,next])}>Older</button>
        </div>
    </section>;
}
