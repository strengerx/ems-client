import toast from "react-hot-toast";
import { confirmAction } from "../store/confirmation";
import { useState } from "react";
import { Link } from "react-router-dom";
import { isAxiosError } from "axios";
import { useQueryClient } from "@tanstack/react-query";
import { Refresh, Status, Title } from "../components/Operations";
import { api, useReport } from "../services/operations";
import { authHeaders } from "../utils/authHeader";
import { exact, duration, type Display } from "../utils/dateTime";

type Config = Display & {
    heartbeatSeconds:number; metrics:boolean; activityDays:number; incidentDays:number; automatic:boolean;
    host:string; port:number; secure:boolean; username:string; sender:string; recipient:string;
    delivery:boolean; severities:string[];
};
type Cleanup = { activities:number; incidents:number; at:string };
type RecordData = {
    config:Config; revision:number; passwordSet:boolean; cleanup?:Cleanup; delivery?:{at:string;success:boolean};
    history:{revision:number;actor:string;changedAt:string;fields:string[]}[];
};
type Health = { database:boolean; scannedAt:string; node:string; uptime:number; memoryMiB:number;
    activityTTL:number; offlineSeconds:number; at:string };
type Backup = { id:string; bytes:number; at:string };
const grid = "grid sm:grid-cols-2 xl:grid-cols-3 gap-4 items-end";
const panel = "panel p-5 space-y-4";
const counts = (c:Cleanup) => c.activities + " activities, " + c.incidents + " cleared incidents";
type Action = (work:()=>Promise<string>)=>Promise<void>;

function Editor({ row, run }: { row: RecordData; run: Action }) {
    const [c, set] = useState(row.config);
    const [password, type] = useState("");
    const [clear, forget] = useState(false);
    const [problem, warn] = useState("");
    function field(key: keyof Config, label:string, kind="text", min?:number, max?:number) {
        return <label className="filter">{label}
            <input className="field" type={kind} value={String(c[key])} min={min} max={max} required={kind==="number"}
                maxLength={key==="brand"?48:254} autoComplete="off" onChange={e=>set({...c,[key]:kind==="number" ? Number(e.target.value) : e.target.value})}/>
        </label>;
    }
    function toggle(key:"metrics"|"automatic"|"secure"|"delivery", label:string) {
        return <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={c[key]}
            onChange={e=>set({...c,[key]:e.target.checked})}/>{label}</label>;
    }
    async function logo(file?:File) {
        if(!file) return;
        warn("");
        try {
            if(file.type!=="image/png" || file.size>98000) throw Error();
            const image=await createImageBitmap(file);
            const valid=image.width<=1024 && image.height<=1024;
            image.close();
            if(!valid) throw Error();
            const reader=new FileReader();
            reader.onload=()=>set(old=>({...old,logo:String(reader.result)}));
            reader.readAsDataURL(file);
        } catch { warn("Choose a valid PNG, at most 98 KB and 1024 × 1024 pixels."); }
    }
    return <form className="space-y-5" onSubmit={async e=>{
        e.preventDefault();
        if(c.automatic && (!row.config.automatic || c.activityDays!==row.config.activityDays || c.incidentDays!==row.config.incidentDays)
            && !await confirmAction("Enable permanent hourly cleanup under the selected retention limits?")) return;
        run(async()=>{
            await api.patch("settings",{...c,revision:row.revision,password,clearPassword:clear},authHeaders());
            return "Settings saved.";
        });
    }}>
        <section className={panel} id="display">
            <h2 className="text-xl">Branding and display</h2>
            <div className={grid}>
                {field("brand","Header name · blank uses organization name")}
                <label className="filter">PNG logo · 98 KB maximum<input type="file" accept="image/png" className="field" onChange={e=>logo(e.target.files?.[0])}/></label>
                {c.logo && <div className="flex gap-3"><img className="size-12 object-contain" src={c.logo} alt="Logo preview"/>
                    <button type="button" className="action" onClick={()=>set({...c,logo:""})}>Remove logo</button></div>}
                <label className="filter">Display timezone<input list="timezones" className="field" value={c.zone} required onChange={e=>set({...c,zone:e.target.value})}/>
                    <datalist id="timezones">{[...new Set(["UTC","Asia/Kolkata",...Intl.supportedValuesOf("timeZone")])].map(zone=><option key={zone}>{zone}</option>)}</datalist>
                </label>
                <label className="filter">Date style<select className="field" value={c.dateStyle} onChange={e=>set({...c,dateStyle:e.target.value})}>
                    <option value="standard">30 Dec 2026</option><option value="long">30 December 2026</option><option value="iso">2026-12-30</option>
                </select></label>
                <label className="filter">Clock<select aria-label="Clock" className="field" value={c.clock} onChange={e=>set({...c,clock:e.target.value})}>
                    <option value="24">24-hour</option><option value="12">12-hour</option>
                </select></label>
            </div>
            <p className="muted">Display only. Shift zones, Asia/Kolkata report dates, policy schedules and UTC audit records are unchanged.</p>
            {problem && <p role="alert">{problem}</p>}
        </section>
        <section className={panel} id="agents">
            <h2 className="text-xl">Agent configuration</h2>
            <div className={grid}>{field("heartbeatSeconds","Heartbeat seconds · 8–15","number",8,15)}
                {toggle("metrics","Send resource metrics")}</div>
            <p className="muted">Updated agents apply these preferences after a successful heartbeat. Activity permissions and employee choices remain separate.</p>
        </section>
        <section className={panel} id="mail">
            <h2 className="text-xl">SMTP and notification delivery</h2>
            <div className={grid}>
                {field("host","SMTP host")}{field("port","Port","number",1,65535)}{toggle("secure","Implicit TLS instead of required STARTTLS")}
                {field("username","Username")}
                <label className="filter">Password {row.passwordSet && "· stored"}<input type="password" autoComplete="new-password" className="field"
                    disabled={clear} value={password} maxLength={512} onChange={e=>type(e.target.value)}/></label>
                <label className="text-sm"><input type="checkbox" checked={clear} onChange={e=>{forget(e.target.checked);type("");}}/> Clear stored password</label>
                {field("sender","Sender","email")}{field("recipient","Alert recipient","email")}
                {toggle("delivery","Email new notifications")}
            </div>
            <div className="flex gap-5 flex-wrap">{["critical","warning","info"].map(s=><label key={s} className="capitalize text-sm">
                <input type="checkbox" checked={c.severities.includes(s)} onChange={e=>set({...c,severities:e.target.checked?[...c.severities,s]:c.severities.filter(v=>v!==s)})}/> {s}
            </label>)}</div>
            <p className="muted">In-app alerts remain available. Email contains severity, type and UTC time only. Changing server, TLS, port or user clears the old credential.</p>
            <button type="button" className="control" onClick={()=>run(async()=>{
                await api.post("settings/verify",{},authHeaders()); return "SMTP verified. No message sent.";
            })}>Verify saved SMTP</button>
            {row.delivery && <p>Last delivery: {row.delivery.success?"Accepted":"Failed"} · {exact(row.delivery.at)}</p>}
        </section>
        <section className={panel} id="retention">
            <h2 className="text-xl">Retention policies</h2>
            <div className={grid}>{field("activityDays","Activity days · 0 disables extra cleanup","number",0,3650)}
                {field("incidentDays","Cleared incident days · 1–90","number",1,90)}
                {toggle("automatic","Run hourly cleanup")}</div>
            <p className="muted">These rules can shorten, not extend, existing database expiry. Cleanup permanently removes up to 1,000 records of each type per run.</p>
        </section>
        <div className="flex gap-4 items-center flex-wrap">
            <button className="primary">Save settings</button>
            <span className="muted">Revision {row.revision} · Saves all four sections</span>
        </div>
    </form>;
}

export default function Settings() {
    const client=useQueryClient();
    const query=useReport<RecordData>("settings");
    const health=useReport<Health>("settings/health");
    const copies=useReport<Backup[]>("settings/backups");
    const [busy,wait]=useState(false);
    const [message,say]=useState("");
    const [preview,show]=useState<(Cleanup & {revision:number})|null>(null);
    const row=query.data, h=health.data;
    async function run(work:()=>Promise<string>) {
        wait(true);say("");
        try {
            const result=await work();
            toast.success("Settings operation completed");
            await Promise.all(["settings","settings/display","settings/backups","settings/health"].map(path=>
                client.invalidateQueries({queryKey:["operations",path]})));
            say(result);
        } catch(err) { say(isAxiosError(err) && err.response?.data?.message || "Operation failed. Refresh and check the server."); }
        finally {wait(false);}
    }
    if(!row || query.isError) return <Status query={query}/>;
    const revision=row.revision;
    return <div className="space-y-5">
        <Title title="Settings and system control" detail="Administrator access · Organization-wide preferences"><Refresh query={query}/></Title>
        <nav className="flex flex-wrap gap-3">{["display","agents","mail","retention","recovery","history"].map(id=>
            <a className="control capitalize" href={"#"+id} key={id}>{id}</a>)}
            <Link className="control" to="/workforce">Workforce</Link><Link className="control" to="/alerts">Alert thresholds</Link>
            <Link className="control" to="/monitoring">Activity policy</Link>
        </nav>
        {(message || busy) && <p role="status" className="panel p-3 sticky top-0 z-10 break-words">{busy?"Working…":message}</p>}
        <Status query={health}/>
        {h && <section className={panel}>
            <h2 className="text-xl">System health</h2>
            <div className={grid}>
                <span>MongoDB · {h.database?"Connected":"Unavailable"}</span><span>Node {h.node} · {h.memoryMiB} MiB</span>
                <span>API uptime · {duration(h.uptime*1000)}</span><span>Offline after {h.offlineSeconds}s</span>
                <span>Server activity TTL · {h.activityTTL?h.activityTTL+" days":"Off"}</span><span>Alert scan · {exact(h.scannedAt)}</span>
            </div>
        </section>}
        <fieldset className="space-y-5 min-w-0" disabled={busy}>
            <Editor key={revision} row={row} run={run}/>
            <section className={panel}>
                <h2 className="text-xl">Cleanup using saved rules</h2>
                {row.cleanup && <p className="muted">Last run {exact(row.cleanup.at)} · {counts(row.cleanup)} removed</p>}
                <button className="control" onClick={()=>run(async()=>{
                    const result=await api.post("settings/cleanup",{revision,execute:false},authHeaders());
                    show({...result.data.data,revision});return "Preview only. No records deleted.";
                })}>Preview cleanup</button>
                {preview?.revision===revision && <div className="flex flex-wrap gap-3 items-center">{counts(preview)} eligible
                    <button className="control" disabled={!preview.activities && !preview.incidents} onClick={async ()=>{
                    if(await confirmAction("Permanently delete one batch of eligible records?")) run(async()=>{
                            const result=await api.post("settings/cleanup",{revision,execute:true},authHeaders());
                            show(null);return "Deleted "+counts(result.data.data);
                        });
                    }}>Delete eligible batch</button></div>}
            </section>
            <section className={panel} id="recovery">
                <h2 className="text-xl">Backup and recovery</h2>
                <p className="muted">Encrypted logical backups stay on the API host. Restore creates a separate MongoDB database and never replaces live data. Retain encryption keys separately.</p>
                <button className="primary" onClick={()=>run(async()=>{
                    const result=await api.post("settings/backups",{}, {...authHeaders(),timeout:300000});
                    return "Backup complete · "+result.data.data.count+" documents";
                })}>Create backup</button>
                <Status query={copies}/>
                {copies.data?.map(b=><div className="record flex items-center flex-wrap gap-3" key={b.id}>
                    {exact(b.at)} · {Math.ceil(b.bytes/1024)} KB · {b.id.slice(0,8)}
                    <button className="control" onClick={async ()=>{
                    if(await confirmAction("Create an isolated recovery database from this copy?")) run(async()=>{
                            const result=await api.post("settings/backups/"+b.id+"/restore",{}, {...authHeaders(),timeout:300000});
                            return "Restored "+result.data.data.count+" documents to "+result.data.data.target;
                        });
                    }}>Restore to new database</button>
                </div>)}
            </section>
            <section className={panel} id="history">
                <h2 className="text-xl">Settings history</h2>
                <p className="muted">Last 20 changes. Rollback restores all four sections, including mail and cleanup preferences, as a new revision. It cannot recover deleted records.</p>
                {row.history.map(r=><div className="record space-y-2" key={r.revision}>
                    <p>Revision {r.revision} → {r.revision+1} · {exact(r.changedAt)} · By {r.actor}</p>
                    <p className="muted">{r.fields.join(", ") || "No value changes"}</p>
                    <button className="action" onClick={async ()=>{
                    if(await confirmAction("Restore revision "+r.revision+" including its mail and cleanup rules?")) run(async()=>{
                            await api.post("settings/rollback",{target:r.revision,revision},authHeaders());return "Revision restored.";
                        });
                    }}>Restore revision {r.revision}</button>
                </div>)}
            </section>
        </fieldset>
    </div>;
}
