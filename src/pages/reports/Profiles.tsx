import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Download, Monitor } from "lucide-react";
import { Pager, Refresh, Status, Title } from "../../components/Operations";
import { api, useReport } from "../../services/operations";
import useAuthStore from "../../store/authStore";
import { authHeaders } from "../../utils/authHeader";
import { date, duration, exportDate, organizationZone } from "../../utils/dateTime";

type Person={_id:string;name:string};
type Period={start:string;observed:number|null;attendance:number|null;shifts:number;open:number;
    samples:number;cpu:number|null;memory:number|null;warningRate:number|null};
type Profile={id:string;name:string;department:string|null;active?:boolean;deviceCount:number;memberCount:number;
    periods:Period[];apps:{name:string;category:string;ms:number}[];devices:{id:string;name:string;state:string}[]};
type Query={employeeId?:string;departmentId?:string;from:string;to:string;period:string};
const day=86400000;
const percentage=(n:number|null)=>n==null?"—":n.toFixed(1)+"%";

function Periods({rows}:{rows:Period[]}) {
    const [page,go]=useState(1);
    const peak=Math.max(1,...rows.flatMap(p=>[p.observed??0,p.attendance??0]));
    const limit=12;
    const visible=[...rows].reverse().slice((page-1)*limit,page*limit);
    return <section className="panel">
        <div className="p-5 space-y-2">
            <h2 className="text-xl">Attendance and activity</h2>
            <p className="muted">Completed shifts use their scheduled date, minus breaks and idle pauses. Open shifts are excluded. App time can overlap across devices and is not a measure of productivity.</p>
            <p className="muted">Periods start on the dates below. Weeks start Monday. Only dates inside the selection count.</p>
        </div>
        <div className="overflow-x-auto">
            <table className="grid-table">
                <thead><tr><th>Period start</th><th>Closed / open</th><th>Net attendance</th><th>Observed apps</th></tr></thead>
                <tbody>{visible.map(p=><tr key={p.start}>
                    <td className="whitespace-nowrap">{date(p.start)}</td><td>{p.shifts} / {p.open}</td>
                    {(["attendance","observed"] as const).map(k=><td key={k} className="min-w-36">
                        {duration(p[k])}
                        {p[k]!=null && <div className="mt-1 h-2 rounded-full bg-slate-200 dark:bg-slate-700">
                            <div className={"h-full rounded-full "+(k==="attendance"?"bg-blue-500":"bg-teal-500")} style={{width:100*p[k]/peak+"%"}}/>
                        </div>}
                    </td>)}
                </tr>)}</tbody>
            </table>
        </div>
        <div className="p-5 space-y-2 border-t border-slate-400/20">
            <h2 className="text-xl">Device health trends</h2>
            <p className="muted">Current devices · Sample-weighted means · Up to 90 days from rollout. Queue warnings show the share of storage reports with a warning. Missing readings are not zero.</p>
        </div>
        <div className="overflow-x-auto">
            <table className="grid-table">
                <thead><tr><th>Period start</th><th>Samples</th><th>CPU</th><th>Memory</th><th>Queue warnings</th></tr></thead>
                <tbody>{visible.map(p=><tr key={p.start}>
                    <td className="whitespace-nowrap">{date(p.start)}</td><td>{p.samples||"—"}</td>
                    {(["cpu","memory","warningRate"] as const).map(k=><td key={k} className="min-w-28">{percentage(p[k])}
                        {p[k]!=null && <div className="h-1.5 bg-slate-200 dark:bg-slate-700 mt-1 rounded-full">
                            <div className={"h-full rounded-full "+(k==="warningRate"?"bg-amber-500":"bg-sky-500")} style={{width:p[k]+"%"}}/>
                        </div>}
                    </td>)}
                </tr>)}</tbody>
            </table>
        </div>
        <Pager page={page} limit={limit} total={rows.length} change={go}/>
    </section>;
}

function Breakdown({apps}:{apps:Profile["apps"]}) {
    const [selected,choose]=useState("");
    const [page,go]=useState(1);
    const categories=new Map<string,number>();
    for(const app of apps) categories.set(app.category,(categories.get(app.category)??0)+app.ms);
    const total=apps.reduce((sum,a)=>sum+a.ms,0);
    const filtered=apps.filter(a=>!selected || a.category===selected);
    const limit=8;
    return <section className="panel p-5 space-y-4">
        <h2 className="text-xl">Application categories</h2>
        {!apps.length ? <p className="muted">No confirmed app intervals for these dates.</p> : <>
            <div className="flex flex-wrap gap-2">
                {["",...categories.keys()].map(key=><button key={key} className={key===selected?"primary":"control"}
                    aria-pressed={key===selected} onClick={()=>{choose(key);go(1);}}>
                    {key||"All apps"} · {duration(key?categories.get(key):total)}
                </button>)}
            </div>
            {filtered.slice((page-1)*limit,page*limit).map(app=><div key={app.name}>
                <div className="flex flex-wrap justify-between text-sm gap-1">
                    <span className="break-all">{app.name} · {app.category}</span>
                    <span>{duration(app.ms)} · {(100*app.ms/total).toFixed(1)}%</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-slate-200 dark:bg-slate-700">
                    <div className="h-full rounded-full bg-teal-500" style={{width:100*app.ms/total+"%"}}/>
                </div>
            </div>)}
            <Pager page={page} total={filtered.length} limit={limit} change={go}/>
        </>}
    </section>;
}

function Results({params}:{params:Query}) {
    const admin=useAuthStore(s=>s.user?.role==="admin");
    const query=useReport<Profile>("reports/profile",params);
    const [message,say]=useState("");
    const [busy,setBusy]=useState(false);
    async function download(format:string) {
        setBusy(true);say("");
        try {
            const file=await api.post("reports/profile/export/"+format,null,{...authHeaders(),params,responseType:"blob",timeout:45000});
            const link=document.createElement("a");
            link.href=URL.createObjectURL(file.data);
            link.download="employee-"+params.from+"-"+params.to+"."+format;
            link.click();
            setTimeout(()=>URL.revokeObjectURL(link.href),30000);
        } catch { say("Export unavailable. Try a smaller range or check access."); }
        finally { setBusy(false); }
    }
    const data=query.data;
    if(!data || query.isError) return <Status query={query}/>;
    function sum(k:"attendance"|"observed") {
        const values=data!.periods.flatMap(p=>p[k]==null?[]:[p[k]]);
        return duration(values.length?values.reduce((a,b)=>a+b,0):null);
    }
    return <>
        <div className="flex flex-wrap justify-between items-center gap-3">
            <div className="min-w-0">
                <h2 className="text-2xl break-words">{data.name}</h2>
                <p className="muted">{params.employeeId?(data.active?"Active":"Inactive")+" · "+(data.department||"No department"):
                    data.memberCount+" current members"} · {date(params.from)} – {date(params.to)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
                <Refresh query={query}/>
                {admin && params.employeeId && ["csv","xlsx"].map(f=><button key={f} className="control" disabled={busy} onClick={()=>download(f)}>
                    <Download size={15}/>{f==="csv"?"CSV":"Excel"}
                </button>)}
            </div>
        </div>
        {message && <p role="alert">{message}</p>}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[["Net attendance",sum("attendance")],["Observed app time",sum("observed")],
                ["Applications",data.apps.length],["Current devices",data.deviceCount]].map(([label,value])=>
                <div key={label} className="panel p-4"><p className="muted">{label}</p><strong className="font-display text-2xl">{value}</strong></div>)}
        </div>
        {!!data.devices.length && <div className="flex flex-wrap gap-2">{data.devices.map(d=>
            <Link className="control break-all" key={d.id} to={"/connectivity/"+d.id}><Monitor size={15}/>{d.name} · {d.state}</Link>)}</div>}
        <Breakdown apps={data.apps}/>
        <Periods rows={data.periods}/>
    </>;
}

export default function Profiles() {
    const [url,setUrl]=useSearchParams();
    const [search,find]=useState("");
    const [defaults]=useState(()=>({from:exportDate(Date.now()-6*day),to:exportDate(Date.now())}));
    const [problem,warn]=useState("");
    const people=useReport<Person[]>("attendance/people",{q:search});
    const departments=useReport<Person[]>("monitoring/operations/departments");
    const employeeId=url.get("employeeId")||undefined;
    const departmentId=url.get("departmentId")||undefined;
    const params={employeeId,departmentId,from:url.get("from")||defaults.from,to:url.get("to")||defaults.to,period:url.get("period")||"day"};
    function select(key:string,value:string) {
        const next=new URLSearchParams(url);
        next.delete("employeeId");next.delete("departmentId");
        if(value) next.set(key,value);
        setUrl(next);
    }
    return <div className="space-y-5">
        <Title title="Employee analytics" detail={"Current department membership · "+organizationZone+" · Up to 366 days"}/>
        <section className="panel p-5 space-y-4">
            <div className="flex flex-wrap items-end gap-3">
                <form className="flex flex-wrap gap-2" onSubmit={e=>{e.preventDefault();find(String(new FormData(e.currentTarget).get("q")).trim());}}>
                    <input className="field min-w-0" name="q" maxLength={100} placeholder="Search employee name" aria-label="Search employee name"/>
                    <button className="control">Find</button>
                </form>
                <label className="filter min-w-40 flex-1">Employee
                    <select aria-label="Employee" className="field min-w-36" value={employeeId??""} onChange={e=>select("employeeId",e.target.value)}>
                        <option value="">Choose employee</option>
                        {employeeId && !people.data?.some(p=>p._id===employeeId) && <option value={employeeId}>Selected · {employeeId.slice(-6)}</option>}
                        {people.data?.map(p=><option key={p._id} value={p._id}>{p.name} · {p._id.slice(-6)}</option>)}
                    </select>
                </label>
                <label className="filter min-w-40 flex-1">Department
                    <select aria-label="Department" className="field min-w-36" value={departmentId??""} onChange={e=>select("departmentId",e.target.value)}>
                        <option value="">Choose department</option>
                        {departments.data?.map(p=><option key={p._id} value={p._id}>{p.name}</option>)}
                    </select>
                </label>
            </div>
            <Status query={people}/><Status query={departments}/>
            <form key={url.toString()} className="flex flex-wrap items-end gap-3" onSubmit={e=>{
                e.preventDefault();
                const values=new FormData(e.currentTarget);
                const next=new URLSearchParams(url);
                for(const key of ["from","to","period"])next.set(key,String(values.get(key)));
                const delta=Date.parse(next.get("to")!)-Date.parse(next.get("from")!);
                if(delta<0||delta>=366*day) return warn("Choose 1–366 days, start date first.");
                warn("");setUrl(next);
            }}>
                <label className="filter">From<input type="date" name="from" className="field" required defaultValue={params.from}/></label>
                <label className="filter">Through<input type="date" name="to" className="field" required defaultValue={params.to}/></label>
                <label className="filter">Group by<select className="field" name="period" defaultValue={params.period}>
                    <option value="day">Daily</option><option value="week">Weekly</option><option value="month">Monthly</option>
                </select></label>
                <button className="primary">Apply dates</button>
            </form>
            {problem && <p role="alert">{problem}</p>}
        </section>
        {employeeId || departmentId?<Results key={url.toString()} params={params}/>:<p className="panel p-5">Choose an employee or department to compare activity and attendance.</p>}
    </div>;
}
