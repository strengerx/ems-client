import { useState } from "react";
import { Link } from "react-router-dom";
import { Monitor, Radio, WifiOff, ShieldCheck, TriangleAlert, UserRoundMinus } from "lucide-react";
import { Pager, Refresh, Status, Title } from "../../components/Operations";
import { useReport } from "../../services/operations";
import { detailedTime, locale, organizationZone } from "../../utils/dateTime";
import { useMonitoringStatus } from "../device/useMonitoringStatus";
import DeviceCard, {type Card} from "./DeviceCard";
import Usage from "./Usage";
import { useQueryClient } from "@tanstack/react-query";

const filters=[
    ["all","All devices",Monitor],["online","Online",Radio],["offline","Offline",WifiOff],
    ["authorized","Authorized",ShieldCheck],["warnings","Sync warnings",TriangleAlert],["unassigned","Unassigned",UserRoundMinus],
] as const;
type Filter=typeof filters[number][0];
type Fleet={counts:Record<Filter,number>;cards:Card[];page:number;total:number;limit:number;asOf:string};

export default function DashboardPage() {
    const client=useQueryClient();
    const [department,select]=useState("");
    const [view,filter]=useState<Filter>("all");
    const [page,go]=useState(1);
    const [historyPage,history]=useState(1);
    const [person,setPerson]=useState<{id:string;name:string}>();
    const departments=useReport<{_id:string;name:string}[]>("monitoring/operations/departments");
    const fleet=useReport<Fleet>("monitoring/operations/fleet",{department:department||undefined,page,view});
    const data=fleet.isPaused || fleet.isError?undefined:fleet.data;
    const status=useMonitoringStatus(data?.cards.map(d=>d._id)??[]);
    const names=new Map(departments.data?.map(d=>[d._id,d.name]));
    function focus(id:string,name:string) {
        history(1);
        setPerson({id,name});
        document.getElementById("workday")?.scrollIntoView({block:"start"});
    }
    function clear() { setPerson(undefined); history(1); }
    return <div className="space-y-6">
        <Title title="Fleet overview" detail={data?"Snapshot "+detailedTime(data.asOf)+" "+organizationZone+" · Updates every 5s":"Device presence and authorized activity"}>
            <select className="field max-w-48" aria-label="Filter department" value={department}
                onChange={e=>{select(e.target.value);filter("all");go(1);clear();}}>
                <option value="">All departments</option>
                {departments.data?.map(d=><option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
            <Refresh query={{isFetching:fleet.isFetching,refetch:()=>Promise.all([
                fleet.refetch(),status.refresh(),departments.refetch(),
                client.invalidateQueries({queryKey:["operations","monitoring/operations/usage"]}),
            ])}}/>
        </Title>
        {departments.isError && <p role="alert">Department filters unavailable.</p>}
        <Status query={fleet}/>
        {fleet.isPaused && <p role="status">Fleet unavailable. Waiting for a connection.</p>}
        {data && <>
            <div aria-label="Filter device cards" role="group" className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
                {filters.map(([key,label,Icon])=><button key={key} type="button" aria-pressed={view===key}
                    onClick={()=>{filter(key);go(1);}}
                    className="panel fleet-stat text-left p-4 transition-colors hover:border-teal-500">
                    <div className="flex items-center justify-between gap-2">
                        <strong className="font-display text-3xl">{data.counts[key].toLocaleString(locale)}</strong>
                        <Icon size={18} className={key==="warnings" && data.counts.warnings?"text-amber-600":"text-teal-600 dark:text-teal-400"}/>
                    </div>
                    <span className="block text-sm mt-2">{label}</span>
                    <span className="block h-1 mt-3 rounded-full bg-slate-400/25 overflow-hidden" aria-hidden>
                        <span className={"block h-full rounded-full "+(key==="warnings"?"bg-amber-500":"bg-teal-500")}
                            style={{width:100*data.counts[key]/(data.counts.all||1)+"%"}}/>
                    </span>
                </button>)}
            </div>
            <section className="space-y-3">
                <div className="flex flex-wrap justify-between gap-2 items-center">
                    <div><h2 className="text-xl">Live devices</h2>
                        <p className="muted">{data.total} matching · <span>{data.counts.warnings} with sync warnings</span></p>
                    </div>
                    <Link className="action" to="/devices">Device directory →</Link>
                </div>
                {status.unavailable && <p role="status">Live status unavailable. App names are hidden until the next successful check.</p>}
                {!data.cards.length && <div className="panel p-5">No devices in this view.
                    <button className="action ml-2" onClick={()=>{go(1);filter("all");}}>Show all devices in scope</button>
                </div>}
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {data.cards.map(card=><DeviceCard key={card._id} card={card} status={status.rows.get(card._id)}
                        department={names.get(card.department??"")} focus={focus}/>)}
                </div>
                <Pager {...data} change={go}/>
                <p className="muted">Select an employee for their activity. Authorization does not mean an app is in focus. Offline time is not attendance.</p>
            </section>
        </>}
        <Usage department={department} page={historyPage} go={history} person={person} focus={focus} clear={clear}/>
    </div>;
}
