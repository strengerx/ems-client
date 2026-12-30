import { useState } from "react";
import { Link } from "react-router-dom";
import { Empty, Pager, Status } from "../../components/Operations";
import { duration, exact, organizationZone, time, tableTime } from "../../utils/dateTime";
import { useReport } from "../../services/operations";
import { AppIcon } from "./DeviceCard";

type UsageData={
    apps:{_id:string;ms:number}[];
    timeline:{_id:string;employee?:string;employeeId:string;app:string;start:string;end:string;ms:number}[];
    page:number;limit:number;total:number;ms:number;
};

export default function Usage({department,person,page,go,focus,clear}:{
    department:string;person?:{id:string;name:string};page:number;go:(page:number)=>void;
    focus:(id:string,name:string)=>void;clear:()=>void;
}) {
    const [scale,setScale]=useState("total");
    const query=useReport<UsageData>("monitoring/operations/usage",{
        department:department||undefined,employee:person?.id,page,
    });
    const data=query.isError || query.isPaused?undefined:query.data;
    return <section id="workday" className="space-y-4 scroll-mt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
            <div><h2 className="text-xl break-words">{person?person.name:"Activity insights"}</h2>
                <p className="muted">Last 24 hours · Delivered intervals · {organizationZone}</p></div>
            {person && <button className="control" onClick={clear}>All employees</button>}
            {(person || department) && <Link className="action" to={"/analytics?"+(person?"employeeId="+person.id:"departmentId="+department)}>
                {person?"Employee profile":"Department analytics"}
            </Link>}
            <Link to="/reports" className="action">Full reports →</Link>
        </div>
        <Status query={query}/>
        {query.isPaused && <p role="status">Waiting for a connection.</p>}
        {data && <div className="grid gap-4 xl:grid-cols-[2fr_3fr]">
            <section className="panel p-5 space-y-4">
                <div className="flex flex-wrap gap-2 justify-between items-center">
                    <h3 className="text-lg">Application usage</h3>
                    <select className="field" aria-label="Application chart scale" value={scale} onChange={e=>setScale(e.target.value)}>
                        <option value="total">Share of total</option>
                        <option value="peak">Relative to top app</option>
                    </select>
                </div>
                <p className="muted">Top six · {duration(data.ms)} across all apps</p>
                {!data.apps.length && <Empty>No delivered app time in this window.</Empty>}
                {data.apps.map(({_id,ms})=>{
                    const share=100*ms/(data.ms||1);
                    const width=scale==="total"?share:100*ms/Math.max(1,...data.apps.map(a=>a.ms));
                    return <div key={_id} className="flex items-center gap-3">
                        <AppIcon name={_id}/>
                        <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex flex-wrap justify-between gap-1 text-sm">
                                <strong className="break-all">{_id}</strong>
                                <span>{duration(ms)} · {share.toFixed(1)}%</span>
                            </div>
                            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700">
                                <div className="h-full rounded-full bg-teal-600 dark:bg-teal-400" style={{width:width+"%"}}/>
                            </div>
                        </div>
                    </div>;
                })}
            </section>
            <section className="panel">
                <h3 className="text-lg p-5">Employee timeline</h3>
                {!data.total && <p className="px-5 pb-5 muted">No acknowledged intervals to show.</p>}
                <ol className="px-5">{data.timeline.map(row=>
                    <li key={row._id} className="relative ml-1 border-l border-slate-300 dark:border-slate-600 pb-4 pl-4">
                        <span className="absolute -left-1 top-1.5 size-2 rounded-full bg-teal-500"/>
                        <div className="flex items-center justify-between gap-3 text-sm">
                            <button className="action text-left break-all" onClick={()=>focus(row.employeeId,row.employee??"Former employee")}>
                                {row.employee??"Former employee"}
                            </button>
                            <span className="shrink-0">{duration(row.ms)}</span>
                        </div>
                        <div className="flex justify-between flex-wrap gap-1 text-sm">
                            <span className="break-all">{row.app}</span>
                            <span className="muted" title={exact(row.start)+" – "+exact(row.end)}>{tableTime(row.start)} – {time(row.end)}</span>
                        </div>
                    </li>)}</ol>
                <Pager {...data} change={go}/>
            </section>
        </div>}
    </section>;
}
