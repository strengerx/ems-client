import { useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import { Title, Status, Refresh, Empty } from "../../components/Operations";
import { api, useReport, type Page } from "../../services/operations";
import { authHeaders } from "../../utils/authHeader";
import useAuthStore from "../../store/authStore";
import { confirmAction } from "../../store/confirmation";
import { exact } from "../../utils/dateTime";
import type { Employee } from "../../types/employee";
import AuditPage from "./AuditPage";

type Role={_id:string;name:string;grants:string[]};
type AccessData={
    address:string;browser?:string;ip?:string;pinned:boolean;mfa:boolean;
    permissions:string[];grants:string[];roles:Role[];
    assigned:{_id:string;roleId:string}[];
    requests:{_id:string;target:string;actor:string;roleId?:string;action:string;state:string;until:string;reviewer?:string}[];
    sessions:{id:string;name:string;current:boolean;own:boolean;revocable:boolean;ip?:string;browser?:string;created:string;expires:string}[];
    signals:{_id:string;owner:string;ip:string;browser?:string;kind:string;at:string}[];
};
type Run=(route:string,body:object,signOut?:boolean)=>Promise<boolean>;
function Administration({data,run}:{data:AccessData;run:Run}) {
    const me=useAuthStore(s=>s.user?._id);
    const [query,search]=useState("");
    const [action,setAction]=useState("Assign");
    const people=useReport<Page<Employee>>("employees",{q:query||undefined,page:1,limit:50});
    const roles=new Map(data.roles.map(r=>[r._id,r]));
    const names=new Map(people.data?.data.map(p=>[p._id,p.name]));
    return <section className="panel p-5 space-y-5">
        <h2 className="text-xl">Delegated administration</h2>
        <p className="muted">These grants apply organization-wide and add to the base role. Session revocation requires read access and excludes administrators.</p>
        <form className="space-y-3" onSubmit={async e=>{
            e.preventDefault();
            const form=e.currentTarget, body=new FormData(form);
            if(await run("roles",{name:body.get("name"),grants:body.getAll("grant")})) form.reset();
        }}>
            <input required className="field" name="name" aria-label="Role name" minLength={2} maxLength={60} placeholder="Role name"/>
            <div className="flex flex-wrap gap-4">{data.permissions.map(key=><label key={key}>
                <input type="checkbox" name="grant" value={key}/> {key}</label>)}</div>
            <button className="control">Create custom role</button>
        </form>
        <details><summary>Assigned custom roles (up to 500)</summary>
            {data.assigned.map(a=><p key={a._id} className="record break-words">{names.get(a._id)} {a._id} · {roles.get(a.roleId)?.name}</p>)}
        </details>
        <h3>Request a change</h3>
        <p className="muted">A second administrator must approve within 24 hours. Recover removes MFA and browser/IP restrictions. All three actions sign the target out.</p>
        <form className="flex flex-wrap gap-2" onSubmit={e=>{
            e.preventDefault();search(String(new FormData(e.currentTarget).get("q")).trim());
        }}>
            <input className="field" name="q" aria-label="Find account" maxLength={100} placeholder="Name or email"/>
            <button className="control">Find account</button>
        </form>
        <Status query={people}/>
        <form className="flex flex-wrap gap-3 items-end" onSubmit={e=>{
            e.preventDefault();
            const form=new FormData(e.currentTarget);
            void run("requests",{target:form.get("target"),action,roleId:form.get("roleId")||undefined});
        }}>
            <label className="filter">Account (first 50)<select className="field" key={query} required name="target">
                <option value="">Choose account</option>
                {people.data?.data.filter(p=>p.active && p._id!==me).map(p=><option key={p._id} value={p._id}>{p.name} · {p.email}</option>)}
            </select></label>
            <label className="filter">Action<select className="field" value={action} onChange={e=>setAction(e.target.value)}>
                <option value="Assign">Assign or replace role</option><option value="Remove">Remove custom role</option><option value="Recover">Recover access</option>
            </select></label>
            {action==="Assign" && <label className="filter">Custom role<select className="field" required name="roleId">
                <option value="">Choose role</option>{data.roles.map(r=><option key={r._id} value={r._id}>{r.name} · {r.grants.join(", ")}</option>)}
            </select></label>}
            <button className="primary">Request approval</button>
        </form>
        <h3>Approval history</h3>
        {!data.requests.length && <Empty>No access requests.</Empty>}
        {data.requests.map(r=><div className="record break-words space-y-2" key={r._id}>
            <strong>{r.action} {roles.get(r.roleId??"")?.name} · {r.state}</strong>
            <p>Target: {names.get(r.target)} {r.target} · Requested by {names.get(r.actor)} {r.actor}</p>
            {r.roleId && <p>{roles.get(r.roleId)?.grants.join(", ")}</p>}
            {r.reviewer && <p>Reviewed by {names.get(r.reviewer)} {r.reviewer}</p>}
            {r.state==="Pending" && <p>Expires {exact(r.until)}</p>}
            {r.state==="Pending" && me!==r.actor && me!==r.target && [true,false].map(approve=>
                <button key={String(approve)} className="control mr-2" onClick={async()=>{
                    if(await confirmAction((approve?"Approve ":"Reject ")+r.action+" for "+r.target+"?"))
                        await run("requests/"+r._id+"/decision",{approve});
                }}>{approve?"Approve":"Reject"}</button>)}
        </div>)}
    </section>;
}

export default function Access() {
    const query=useReport<AccessData>("access");
    const data=query.isError?undefined:query.data;
    const {user,logout}=useAuthStore();
    const [setup,setSetup]=useState<{secret:string;recovery:string}>();
    const [busy,wait]=useState(false);
    const [message,say]=useState("");
    const [risk,onlyRisk]=useState(false);
    const run:Run=async(route,body,signOut=false)=>{
        if (busy) return false;
        wait(true);say("");
        try {
            const response=await api.post("access/"+route,body,authHeaders());
            if (signOut) {logout();return true;}
            if (route==="setup") setSetup(response.data.data);
            else {toast.success("Security updated");await query.refetch();}
            return true;
        } catch(err) {
            say(isAxiosError(err)?err.response?.data?.message||"Request failed. Try again.":"Security operation failed.");
            return false;
        } finally {wait(false);}
    };
    async function submit(e:FormEvent<HTMLFormElement>,route:string) {
        e.preventDefault();
        const form=e.currentTarget, values=new FormData(form);
        const body={...Object.fromEntries(values),code:values.get("code")||undefined,
            ...(route==="restrictions" && {ip:values.has("ip"),browser:values.has("browser")})};
        if(route!=="setup" && !await confirmAction("Apply this security change and sign out all your sessions?")) return;
        if(await run(route,body,route!=="setup")) form.reset();
    }
    const password=<label className="filter">Current password<input className="field" required type="password" name="password" autoComplete="current-password"/></label>;
    const code=<label className="filter">Fresh authenticator code<input className="field" required name="code" inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code"/></label>;
    const signals=data?.signals.filter(s=>!risk || s.kind!=="Signed in")??[];
    return <div className="space-y-5">
        <Title title="Account security" detail="Sign-in protection, access and recent events"><Refresh query={query}/></Title>
        <Status query={query}/>
        {message && <p role="alert" className="sticky top-0 z-10 panel p-4 text-rose-700 dark:text-rose-300">{message}</p>}
        {data && <fieldset disabled={busy} className="space-y-5 min-w-0">
            <div className="grid gap-3 sm:grid-cols-3">
                {["MFA · "+(data.mfa?"On":"Off"),data.sessions.length+" visible sessions",data.signals.filter(s=>s.kind!=="Signed in").length+" events to review"].map(v=>
                    <div key={v} className="panel p-4 font-display text-xl">{v}</div>)}
            </div>
            <div className="grid gap-4 xl:grid-cols-3">
                <section className="panel p-5 space-y-3">
                    <h2 className="text-xl">Two-factor authentication</h2>
                    {setup ? <form className="space-y-3" onSubmit={e=>submit(e,"enable")}>
                        <p>Enter this setup key in your authenticator within 10 minutes. Use time-based, 6 digits, 30 seconds.</p>
                        <code className="block break-all select-all">{setup.secret}</code>
                        <p>Save this one-use recovery code securely. Using it at sign-in removes MFA.</p>
                        <code className="block break-all select-all">{setup.recovery}</code>
                        <label className="block"><input type="checkbox" required/> I saved my recovery code</label>
                        {code}<button className="primary">Enable MFA</button>
                        <button type="button" className="control ml-2" onClick={()=>setSetup(undefined)}>Hide keys</button>
                    </form>:<form className="space-y-3" onSubmit={e=>submit(e,data.mfa?"disable":"setup")}>
                        <p className="muted">Use an authenticator app alongside your password. Each code works once.</p>
                        {password}{data.mfa && code}<button className="control">{data.mfa?"Disable MFA":"Set up MFA"}</button>
                    </form>}
                </section>
                <form className="panel p-5 space-y-3" onSubmit={e=>submit(e,"password")}>
                    <h2 className="text-xl">Change password</h2>
                    <p className="muted">12+ characters with a letter and a non-letter, up to 72 UTF-8 bytes. Five failed attempts trigger a 15-minute rolling lock.</p>
                    {password}<label className="filter">New password<input required type="password" minLength={12} autoComplete="new-password" className="field" name="next"/></label>
                    {data.mfa && code}<button className="control">Change password</button>
                </form>
                <form className="panel p-5 space-y-3" onSubmit={e=>submit(e,"restrictions")}>
                    <h2 className="text-xl">Access restrictions</h2>
                    <p className="muted">Changing networks or clearing browser storage can lock you out. Arrange recovery with two other administrators first. Browser binding is not hardware identity.</p>
                    <label className="block"><input type="checkbox" name="ip" defaultChecked={!!data.ip}/> Only IP {data.address}</label>
                    <label className="block"><input type="checkbox" name="browser" defaultChecked={data.pinned}/> Only this browser · {data.browser??"Unavailable"}</label>
                    {password}{data.mfa && code}<button className="control">Save restrictions</button>
                </form>
            </div>
            <section className="panel">
                <h2 className="p-5 text-xl">Active sessions · latest 200</h2>
                {data.sessions.map(s=><div key={s.id} className="record flex flex-wrap gap-3 justify-between items-center">
                    <div><strong>{s.name} {s.current && "· This session"}</strong>
                        <p>{s.ip} · Browser {s.browser??"Unknown"} · {exact(s.created)} → {exact(s.expires)}</p></div>
                    {s.revocable && <button className="control" onClick={async()=>{
                        if(await confirmAction("Sign out this session for "+s.name+"?")) await run("sessions/revoke",{session:s.id},s.current);
                    }}>Revoke session</button>}
                </div>)}
            </section>
            <section className="panel">
                <div className="p-5 flex flex-wrap gap-3 justify-between"><h2 className="text-xl">Login activity · latest 50</h2>
                    <label><input type="checkbox" checked={risk} onChange={e=>onlyRisk(e.target.checked)}/> Review unusual events only</label>
                </div>
                {!signals.length && <Empty>No matching login events.</Empty>}
                {signals.map(s=><div key={s._id} className="record break-words">
                    <strong>{s.kind}</strong> · {exact(s.at)} · {s.ip} · Browser {s.browser??"Unknown"} · {s.owner}
                </div>)}
            </section>
            {user?.role==="admin"?<Administration data={data} run={run}/>:<>
                <p>Additional permissions: {data.grants.join(", ")||"None"}</p>
                {data.grants.includes("audit.read") && <AuditPage/>}
            </>}
        </fieldset>}
    </div>;
}
