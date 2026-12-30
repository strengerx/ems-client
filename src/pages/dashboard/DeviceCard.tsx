import { AppWindow, Globe, CodeXml, MessageSquare, Table2, FileText, Monitor, TriangleAlert, History, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import RelativeTime from "../../components/RelativeTime";
import { duration } from "../../utils/dateTime";
import type { IDeviceClientResponse } from "../../types/device";
import type { Snapshot } from "../device/useMonitoringStatus";

export type Card = Pick<IDeviceClientResponse,"_id"|"deviceId"|"hostname"|"lastSeen"|"storage"|"isActive"> & {
    employee?:string; employeeId?:string; department?:string; warnings:boolean;
};

export function AppIcon({name}:{name?:string|null}) {
    const Icon=!name?Monitor:/chrome|msedge|firefox|brave|opera/i.test(name)?Globe:
        /code|studio|terminal|idea/i.test(name)?CodeXml:/teams|slack|zoom/i.test(name)?MessageSquare:
        /excel|calc/i.test(name)?Table2:/word|notepad|writer/i.test(name)?FileText:AppWindow;
    return <span className="inline-grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-200">
        <Icon size={18} aria-hidden="true"/>
    </span>;
}

function diagnostic(s:Card["storage"]) {
    if(!s || s.metricsUnavailable) return "Queue metrics unavailable · Check agent health";
    if(s.paused) return ({
        disk:"Low disk space · Free space on this device",
        rows:"Queue row limit · Check API delivery",
        bytes:"Queue size limit · Check API delivery",
        recovery:"Recovery required · Review agent storage",
        "write-error":"Write failed · Check disk and permissions",
    } as Record<string,string>)[s.reason??""] ?? "Storage paused · Inspect local storage";
    if(s.unverifiedReceipt) return "Batch not fully confirmed · "+(s.held?s.held+" held · ":"")+"Check API receipts";
    if(s.held) return s.held+" held · Review receipt and policy scope";
    if(!s.bulkEnabled) return "Delivery off · Check agent configuration";
    if(s.pending && (s.oldestPendingAgeMs??0)>=300000) return "Backlog "+duration(s.oldestPendingAgeMs)+" · Check connectivity and policy hours";
    if(s.pending) return s.pending+" pending"+(s.oldestPendingAgeMs?" · Oldest "+duration(s.oldestPendingAgeMs):"");
    return s.pending===0?"Queue empty":"Queue depth not reported";
}

export default function DeviceCard({card:d,status:s,department,focus}:{
    card:Card;status?:Snapshot;department?:string;focus:(id:string,name:string)=>void;
}) {
    const last=s?.presence.lastSeen??d.lastSeen;
    const online=s?.presence.online;
    return <article className="panel flex flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
                <h3 className="truncate text-lg" title={d.hostname||d.deviceId}>{d.hostname||d.deviceId}</h3>
                {d.employeeId && d.employee ?
                    <button className="action max-w-full truncate" onClick={()=>focus(d.employeeId!,d.employee!)}>{d.employee}</button>
                    : <span className="muted">Unassigned</span>}
                {department && <p className="muted truncate">{department}</p>}
            </div>
            <span className={"flex items-center gap-1.5 text-xs font-medium "+(online?"text-teal-700 dark:text-teal-300":"text-slate-500 dark:text-slate-400")}>
                <span className={"size-2 rounded-full "+(online?"bg-teal-500":"bg-slate-400")}/>
                {!d.isActive?"Disabled":!s?"Unknown":online?"Online":"Offline"}
            </span>
        </div>
        <div className="flex items-center gap-3">
            <AppIcon name={s?.app}/>
            <div className="min-w-0">
                <p className="break-words text-sm font-medium">{s?.app || s?.visibility || "Live status unavailable"}</p>
                <p className="muted">{s?.authorization==="Granted"?"Authorized":s?.collection??"Waiting for update"}</p>
            </div>
        </div>
        <div className="mt-auto space-y-2 text-sm">
            <div className={"flex items-start gap-2 "+(d.warnings?"text-amber-700 dark:text-amber-300":"muted")}>
                {d.warnings && <TriangleAlert size={15} className="mt-0.5 shrink-0"/>}
                <span>{!online && "Last report: "}{diagnostic(d.storage)}</span>
            </div>
            {d.storage?.lastAcceptedUploadAt && <div className="muted">Last confirmed batch: <RelativeTime value={d.storage.lastAcceptedUploadAt}/></div>}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-400/20 pt-3">
                <span className="muted">{last?<RelativeTime value={last}/>:"Never seen"}</span>
                <div className="flex gap-3">
                    <Link className="action flex items-center gap-1" to={"/connectivity/"+d._id}><History size={14}/>Connections</Link>
                    <Link className="action flex items-center" to={"/activities?deviceId="+encodeURIComponent(d.deviceId)}>Logs<ArrowUpRight size={14}/></Link>
                </div>
            </div>
        </div>
    </article>;
}
