import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Title, Refresh, Status } from "../../components/Operations";
import { api, useReport } from "../../services/operations";
import { authHeaders } from "../../utils/authHeader";
import useAuthStore from "../../store/authStore";

type Policy = { revision:string; expiresAt:string; days:number[]; startMinute:number; endMinute:number;
    apps:string[]; exclude:string[]; live:boolean };
type Assignment = { id:string; deviceId:string; state:string };
type View = { managed:boolean; policy:Policy|null; devices:Assignment[] };
const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const clock = (n:number) => String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
const names = (s:string) => [...new Set(s.toLowerCase().split(/[,\n]/).map(n=>n.trim()).filter(Boolean))];
const minutes = (s:string) => Number(s.slice(0,2))*60+Number(s.slice(3));

function Editor({policy,busy,save}:{policy:Policy|null;busy:boolean;save:(body:unknown)=>void}) {
    const [problem,setProblem]=useState("");
    return <details className="panel p-5">
        <summary className="cursor-pointer font-semibold">Configure activity policy</summary>
        <form className="mt-5 space-y-4" onSubmit={e=>{
            e.preventDefault();
            const f=new FormData(e.currentTarget);
            const value=(name:string)=>String(f.get(name)??"");
            const input={apps:names(value("apps")),exclude:names(value("exclude")),
                days:f.getAll("days").map(Number),live:f.has("live"),
                startMinute:minutes(value("start")),endMinute:value("end")==="00:00"?1440:minutes(value("end")),
                expiresAt:new Date(value("expires")+"Z").toISOString()};
            if (!input.days.length || input.startMinute>=input.endMinute || Date.parse(input.expiresAt)<=Date.now()
                || !input.apps.some(app=>!input.exclude.includes(app)))
                return setProblem("Select days, a valid daytime range, a future expiry and at least one allowed app.");
            setProblem(""); save({policy:input});
        }}>
            <div className="grid sm:grid-cols-2 gap-4">
                <label className="filter">Allowed executables<textarea className="field" name="apps" required
                    placeholder="editor.exe, browser.exe" defaultValue={policy?.apps.join(", ")}/></label>
                <label className="filter">Excluded executables<textarea className="field" name="exclude"
                    defaultValue={policy?.exclude.join(", ")}/></label>
            </div>
            <p className="muted">Exact file names only, separated by commas. Exclusions take priority. No wildcards or window titles.</p>
            <div className="flex flex-wrap gap-4">{days.map((day,i)=><label key={day} className="text-sm">
                <input name="days" type="checkbox" value={i} defaultChecked={policy?policy.days.includes(i):i>0&&i<6}/> {day}</label>)}</div>
            <div className="flex flex-wrap gap-4">
                <label className="filter">Start<input className="field" type="time" name="start" required defaultValue={clock(policy?.startMinute??540)}/></label>
                <label className="filter">End · 00:00 for midnight<input className="field" type="time" name="end" required defaultValue={clock((policy?.endMinute??1020)%1440)}/></label>
                <label className="filter">Expires (UTC)<input className="field" type="datetime-local" name="expires" required defaultValue={policy?.expiresAt.slice(0,16)}/></label>
            </div>
            <label className="block text-sm"><input type="checkbox" name="live" defaultChecked={policy?.live}/> Share allowed live app names with admins and managers</label>
            <p className="muted">Each save replaces the organization policy and requires fresh participation. Old queued events cannot move to the new policy.</p>
            {problem && <p role="alert">{problem}</p>}
            <div className="flex flex-wrap gap-2"><button disabled={busy} className="primary">Publish policy</button>
                {policy && <button className="control" type="button" disabled={busy} onClick={()=>{
                    if (confirm("Stop authorization for all devices?")) save({policy:null});
                }}>Disable policy</button>}</div>
        </form>
    </details>;
}

function Choice({device,policy,busy,change,expired}:{expired:boolean;device:Assignment;policy:Policy;busy:boolean;change:(body:unknown)=>void}) {
    const [consent,setConsent]=useState(false);
    const send=(state:string)=>change({device:device.id,revision:policy.revision,state,consent});
    return <section className="panel p-5 space-y-3">
        <h2 className="break-all">Device {device.deviceId}</h2>
        <p className="muted">Participation: {device.state}</p>
        {device.state==="joined" ? <p>On this device, review the agent notice and enter <code className="break-all">join {policy.revision}</code> in the unlocked agent terminal. Repeat after a restart.</p> :
            <label className="block text-sm"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> I voluntarily agree to this policy for this device{policy.live?", including live app visibility":""}.</label>}
        <div className="flex gap-2 flex-wrap">
            {device.state==="joined" ? <button className="control" disabled={busy} onClick={()=>send("paused")}>Pause participation</button> :
                <button className="primary" disabled={!consent||busy||expired} onClick={()=>send("joined")}>
                    {device.state==="paused"?"Resume participation":"Join policy"}</button>}
            <button className="control" disabled={busy||device.state==="declined"} onClick={()=>send("declined")}>Decline</button>
        </div>
    </section>;
}

export default function MonitoringPage() {
    const admin=useAuthStore(s=>s.user?.role==="admin");
    const result=useReport<View>("monitoring");
    const client=useQueryClient();
    const [busy,setBusy]=useState(false);
    const [message,say]=useState("");
    async function update(body:unknown,publish=false) {
        setBusy(true); say("");
        try {
            if (publish) await api.patch("monitoring",body,authHeaders());
            else await api.post("monitoring/participation",body,authHeaders());
            say(publish?"Policy updated.":"Participation updated.");
        } catch { say("Could not save. Check your settings and access, then refresh."); }
        finally {
            await client.invalidateQueries({queryKey:["operations","monitoring"]});
            setBusy(false);
        }
    }
    const policy=result.data?.policy;
    return <div className="space-y-5">
        <Title title="Activity privacy" detail="Optional participation · Independent of attendance"><Refresh query={result}/></Title>
        <Status query={result}/>
        {message && <p role="status">{message}</p>}
        {result.data && <>
            {admin && <Editor key={policy?.revision??"none"} policy={policy??null} busy={busy} save={body=>update(body,true)}/>}
            {policy ? <section className="panel p-5 space-y-2 break-words">
                <h2>{Date.parse(policy.expiresAt)<=result.dataUpdatedAt?"Expired":"Activity policy"} · {policy.revision}</h2>
                <p>{policy.days.map(n=>days[n]).join(", ")} · {clock(policy.startMinute)} – {clock(policy.endMinute)} · Both device and server local hours must match</p>
                <p>Expires {policy.expiresAt} · Live app sharing: {policy.live?"On":"Off"}</p>
                <p>Allowed: {policy.apps.join(", ")} · Excluded: {policy.exclude.join(", ")||"None"}</p>
                <p className="muted">Admins and managers can review approved app names, device IDs, times and durations. No titles or keystrokes. Pause or decline at any time. Previously delivered records remain.</p>
            </section> : <p className="panel p-5">No activity policy available.</p>}
            {!result.data.devices.length && <p className="muted">No active device assigned to your account.</p>}
            {policy && result.data.managed && result.data.devices.map(d=><Choice key={policy.revision+d.id+d.state}
                device={d} policy={policy} busy={busy} change={update} expired={Date.parse(policy.expiresAt)<=result.dataUpdatedAt}/>)}
            {policy && !result.data.managed && <p className="muted">Legacy policy: participation is managed at the agent terminal.</p>}
        </>}
    </div>;
}
