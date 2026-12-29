import { useState } from "react";
import { CalendarDays, Clock3 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Pager, Refresh, Status, Title } from "../../components/Operations";
import { api, useReport } from "../../services/operations";
import useAuthStore from "../../store/authStore";
import { authHeaders } from "../../utils/authHeader";
import { weekdays } from "./weekdays";
import Schedule, { type Settings } from "./Schedule";

type Person = {_id:string; name:string};
type Entry = {day:string; zone:string; kind:string; checkIn:string; checkOut:string|null;
    breakMs:number; idleMs:number; netMs:number; lateMs:number; earlyMs:number};
type Data = {month:string; shift:{day:string;kind:string}; personal:boolean; configured:boolean; settings:Settings; defaults:Settings;
    finished:boolean; records:Entry[]; active:null | (Entry & {id:string;revision:number;pause:string|null})};

function duration(ms:number) {
    if (ms<60000) return ms>0 ? "<1m" : "0m";
    return Math.floor(ms/3600000)+"h "+Math.floor(ms%3600000/60000)+"m";
}
function time(value:string,zone:string) {
    return new Date(value).toLocaleTimeString("en-GB",{timeZone:zone,hour:"2-digit",minute:"2-digit"});
}

function PersonPicker({self,person,choose}:{self:Person;person:Person;choose:(p:Person)=>void}) {
    const [q,search] = useState("");
    const directory = useReport<Person[]>("attendance/people",{q});
    const options = new Map([self,person,...directory.data??[]].map(p=>[p._id,p]));
    return <form className="flex items-end gap-2 flex-wrap" onSubmit={e=>{
        e.preventDefault(); search(String(new FormData(e.currentTarget).get("q")).trim());
    }}>
        <label className="filter">Find by name<input name="q" className="field" maxLength={100} placeholder="Search accounts"/></label>
        <button className="control">Find</button>
        <label className="filter min-w-0 flex-1">View attendance
            <select className="field min-w-40" value={person._id} onChange={e=>choose(options.get(e.target.value)!)}>
                {[...options.values()].map(p=><option key={p._id} value={p._id}>{p._id===self._id?"My attendance":p.name+" · "+p._id.slice(-6)}</option>)}
            </select>
        </label>
        {directory.isError && <span role="alert">Directory unavailable</span>}
    </form>;
}

function Exceptions({month}:{month:string}) {
    const [page,go]=useState(1);
    const result=useReport<{total:number;limit:number;data:(Entry & {name:string;employeeId:string})[]}>(
        "attendance/exceptions",{month,page});
    return <section className="panel overflow-x-auto">
        <h2 className="p-5">Team late arrivals & early departures</h2>
        <Status query={result}/>
        {result.data && (!result.data.total?<p className="px-5 pb-5 muted">No exceptions for completed shifts.</p>:<>
            <table className="grid-table whitespace-nowrap"><thead><tr>
                <th>Employee</th><th>Shift date</th><th>Late</th><th>Early</th>
            </tr></thead><tbody>
                {result.data.data.map(row=><tr key={row.day+row.employeeId}>
                    <td>{row.name} <small>{row.employeeId.slice(-6)}</small></td><td>{row.day} {row.zone}</td>
                    <td>{row.lateMs?duration(row.lateMs):"-"}</td><td>{row.earlyMs?duration(row.earlyMs):"-"}</td>
                </tr>)}
            </tbody></table>
            <Pager page={page} total={result.data.total} limit={result.data.limit} change={go}/>
        </>)}
    </section>;
}

function Month({data}:{data:Data}) {
    const start = new Date(data.month+"-01T00:00:00Z");
    const offset = (start.getUTCDay()+6)%7;
    const count = new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate();
    const entries = new Map(data.records.map(r=>[r.day,r]));
    const closed = data.records.filter(row=>row.checkOut);
    const stats = [["Completed shifts",closed.length],["Net time",duration(closed.reduce((n,r)=>n+r.netMs,0))],
        ["Late arrivals",closed.filter(r=>r.lateMs).length],["Early departures",closed.filter(r=>r.earlyMs).length]];
    return <>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{stats.map(([label,value])=>
            <div key={label} className="panel p-4"><p className="muted">{label}</p>
                <strong className="font-display text-2xl">{value}</strong></div>)}</div>
        <section className="panel p-3 sm:p-5">
            <h2 className="mb-4 flex items-center gap-2"><CalendarDays size={18}/>{start.toLocaleDateString("en",{month:"long",year:"numeric",timeZone:"UTC"})}</h2>
            <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs">
                {weekdays.map(day=><div className="font-semibold pb-2" key={day}>{day}</div>)}
                {Array.from({length:count},(_,i)=>{
                    const day=data.month+"-"+String(i+1).padStart(2,"0");
                    const row=entries.get(day);
                    const holiday=row ? row.kind==="Holiday" : data.settings.holidays.includes(day);
                    const off=data.configured && !data.settings.days.includes((offset+i)%7+1);
                    const label=row ? (row.checkOut?duration(row.netMs):"Open") : holiday?"Holiday":off?"Off":"";
                    return <div key={day} style={i===0?{gridColumnStart:offset+1}:undefined}
                        title={day+" "+label} className={"rounded-lg py-2 sm:py-3 "+(day===data.shift.day?"ring-2 ring-blue-500 ":"")+
                            (row?"bg-teal-100 text-teal-900":holiday?"bg-amber-100 text-amber-900":off?"bg-slate-100 dark:bg-slate-900":"border border-slate-200 dark:border-slate-700")}>
                        <b>{i+1}</b><div className="hidden sm:block h-4 mt-1">{label}</div>
                    </div>;
                })}
            </div>
            <p className="muted mt-4">Teal: recorded · Amber: holiday · Blank days do not indicate absence. Totals exclude open shifts.</p>
        </section>
        <section className="panel overflow-x-auto">
            <h2 className="p-5">Shift records</h2>
            {!data.records.length ? <p className="px-5 pb-5 muted">No check-ins this month.</p> :
            <table className="grid-table whitespace-nowrap">
                <thead><tr>{["Shift date","In","Out","Break","Idle","Net","Late","Early"].map(h=><th key={h}>{h}</th>)}</tr></thead>
                <tbody>{[...data.records].reverse().map(r=><tr key={r.day}><td>{r.day}<div className="muted">{r.kind} · {r.zone}</div></td>
                    <td>{time(r.checkIn,r.zone)}</td><td>{r.checkOut?time(r.checkOut,r.zone):"Open"}</td>
                    <td>{duration(r.breakMs)}</td><td>{duration(r.idleMs)}</td><td>{duration(r.netMs)}</td>
                    <td>{r.lateMs?duration(r.lateMs):"—"}</td><td>{r.earlyMs?duration(r.earlyMs):"—"}</td></tr>)}</tbody>
            </table>}
        </section>
    </>;
}

export default function AttendancePage() {
    const self = useAuthStore(s=>s.user);
    if (!self) return null;
    return <AttendanceView self={self}/>;
}

function AttendanceView({self}:{self:Person & {role:string}}) {
    const client = useQueryClient();
    const [selected,choose] = useState<Person|null>(null);
    const person=selected??self;
    const mine=person._id===self._id;
    const [month,setMonth]=useState("");
    const [busy,setBusy]=useState(false);
    const [notice,say]=useState("");
    const [consent,agree]=useState(false);
    const result = useReport<Data>("attendance",{month:month||undefined,employeeId:person._id});
    const data=result.data;
    const active=data?.active;
    async function change(action:string, settings?:{owner:string;settings:Settings|null}) {
        setBusy(true); say("");
        try {
            if (settings) await api.patch("attendance/schedule",settings,authHeaders());
            else await api.post("attendance/clock",action==="in"?{action}:{
                action,session:active?.id,revision:active?.revision,
                ...(["idle","break"].includes(action)?{consent}:{}),
            },authHeaders());
            agree(false);
            say(settings?"Schedule saved.":"Attendance updated.");
        } catch (err) {
            say(isAxiosError(err) && err.response?.status===409 ? "Shift changed. Review the refreshed record." :
                "Could not save. Check your connection, time zone and dates.");
        } finally {
            await Promise.all(["attendance","attendance/exceptions"].map(path=>client.invalidateQueries({queryKey:["operations",path]})));
            setBusy(false);
        }
    }
    return <div className="space-y-5">
        <Title title="Attendance" detail={mine?"My shifts and breaks":person.name+" · Read-only records"}>
            <Refresh query={result}/>
        </Title>
        {self.role!=="employee" && <PersonPicker self={self} person={person} choose={p=>{choose(p);say("");agree(false);setMonth("");}}/>}
        <Status query={result}/>
        {notice && <p role="status" className="panel p-3">{notice}</p>}
        {data && <>
            <section className="rounded-2xl bg-slate-950 text-white p-5 sm:p-7 flex items-center justify-between flex-wrap gap-5">
                <div><div className="flex gap-2 items-center text-teal-300 text-sm"><Clock3 size={16}/>{active?.day??data.shift.day} · {active?.zone??data.settings.zone}</div>
                    <h2 className="text-3xl my-2">{active ? active.pause==="break"?"On break":active.pause==="idle"?"Idle pause":"Checked in":data.finished?"Checked out":"Not checked in"}</h2>
                    <p className="text-sm text-slate-300">{active ? "Started "+time(active.checkIn,active.zone)+" · "+duration(active.netMs)+" net" :
                        data.shift.kind==="Scheduled"?data.settings.start+" – "+data.settings.end+" · "+data.settings.grace+" min grace":data.shift.kind}</p>
                </div>
                {data.finished && !active && data.records.filter(r=>r.day===data.shift.day && r.checkOut).map(r=>
                    <div key={r.day} className="flex gap-6 text-sm">{[["In",time(r.checkIn,r.zone)],["Out",time(r.checkOut!,r.zone)],["Net time",duration(r.netMs)]].map(([label,value])=>
                        <div key={label}><p className="text-slate-300">{label}</p><strong className="font-display text-xl">{value}</strong></div>)}</div>)}
                {mine && (active || !data.finished) && <div className="space-y-3 max-w-sm">
                    {active && !active.pause && <label className="text-sm flex items-start gap-2">
                        <input type="checkbox" className="mt-1" checked={consent} onChange={e=>agree(e.target.checked)}/>
                        I agree to record this pause and its duration for attendance review.</label>}
                    <div className="flex flex-wrap gap-2">
                        {!active && !data.finished && <button className="primary" disabled={busy} onClick={()=>change("in")}>Check in</button>}
                        {active && <>
                            {active.pause?<button disabled={busy} className="primary" onClick={()=>change("resume")}>Resume work</button>:
                            <>{["break","idle"].map(k=><button className="control" key={k} disabled={busy||!consent} onClick={()=>change(k)}>Start {k}</button>)}</>}
                            <button className="primary" disabled={busy} onClick={()=>change("out")}>Check out</button>
                        </>}
                    </div>
                </div>}
            </section>
            {self.role==="admin" && <Schedule key={person._id} settings={data.settings} defaults={data.defaults} owner={person._id}
                name={person.name} personal={data.personal} busy={busy} save={(owner,settings)=>change("schedule",{owner,settings})}/>}
            <label className="filter w-fit">Attendance month<input type="month" className="field" value={month||data.month} onChange={e=>setMonth(e.target.value)}/></label>
            <Month data={data}/>
            {self.role!=="employee" && <Exceptions key={data.month} month={data.month}/>}
        </>}
    </div>;
}
