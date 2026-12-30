import { useState } from "react";
import { isAxiosError } from "axios";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Empty, Pager, Refresh, Status, Title } from "../components/Operations";
import { confirmAction } from "../store/confirmation";
import { api, useReport } from "../services/operations";
import { authHeaders } from "../utils/authHeader";
import { exact } from "../utils/dateTime";

const rings=["hold","pilot","standard","broad"];
type Release={version:string;sha256:string};
type Rollout={_id:string;group:string;ring:string;revision:number;current?:Release;previous?:Release;
    history:{action:string;at:string;current?:Release;actor:string}[]};
type Device={_id:string;deviceId:string;hostname?:string;agentVersion:string;fleetGroup?:string;ring?:string;
    lastSeen?:string;health:string;isActive:boolean;retiredAt?:string;storage?:{pending?:number;held?:number;reason?:string};
    deploymentStatus?:{state:string;configRevision:number;target?:string}};
type Inventory={versions:{_id:string;count:number}[];rollouts:Rollout[];devices:Device[];page:number;limit:number;total:number;
    config:{revision:number;heartbeatSeconds:number;metrics:boolean}};

export default function Deployments() {
    const [page,go]=useState(1);
    const [filters,filter]=useState<Record<string,string>>({});
    const [busy,wait]=useState(false);
    const [error,say]=useState("");
    const query=useReport<Inventory>("deployments",{...filters,page,limit:12});
    const data=query.isError?undefined:query.data;
    async function save(path:string,body:object,question:string,patch=false) {
        if(busy || !await confirmAction(question)) return;
        wait(true);say("");
        try {
            await api.request({url:"deployments/"+path,method:patch?"PATCH":"POST",data:body,...authHeaders()});
            await query.refetch();
            toast.success("Fleet updated");
        } catch(err) {say(isAxiosError(err)?err.response?.data?.message||"Refresh and try again.":"Update failed.");}
        finally {wait(false);}
    }
    return <div className="space-y-5">
        <Title title="Agent deployments" detail="Windows x64 · Updates require a staged, signed MSI and a locally trusted publisher.">
            <Link to="/settings" className="control">Agent settings</Link><Refresh query={query}/>
        </Title>
        {error && <p className="panel p-4 text-rose-700 dark:text-rose-300" role="alert">{error}</p>}
        <form className="panel p-4 flex gap-3 flex-wrap" onSubmit={e=>{
            e.preventDefault();go(1);
            filter(Object.fromEntries([...new FormData(e.currentTarget)].map(([k,v])=>[k,String(v).trim()]).filter(([,v])=>v)));
        }}>
            <input className="field" aria-label="Device or version" name="q" placeholder="Device or version" maxLength={100}/>
            <input className="field" aria-label="Filter group" name="group" placeholder="Exact group" maxLength={48}/>
            <select className="field" name="ring" aria-label="Filter ring"><option value="">All rings</option>{rings.map(r=><option key={r}>{r}</option>)}</select>
            <button className="control">Filter inventory</button>
            <button type="reset" className="action" onClick={()=>{filter({});go(1);}}>Reset</button>
        </form>
        <Status query={query}/>
        {data && <fieldset disabled={busy} className="space-y-5 min-w-0">
            <div className="flex flex-wrap gap-3">
                <div className="panel p-4"><h2>{data.total} {data.total===1?"device":"devices"}</h2><p className="muted">Config r{data.config.revision} · {data.config.heartbeatSeconds}s · Metrics {data.config.metrics?"on":"off"}</p></div>
                {data.versions.map(v=><div key={v._id} className="panel p-4 break-all"><h2>{v._id||"Unknown"}</h2>{v.count} devices</div>)}
            </div>
            <section className="panel p-5 space-y-3">
                <h2 className="text-xl">Release approval</h2>
                <p className="muted">Applies to the entire named group and ring, regardless of inventory filters. Stage the MSI in the managed package cache before approval. Hold never updates.</p>
                <form className="flex flex-wrap gap-2" onSubmit={e=>{
                    e.preventDefault();
                    const {group,ring,version,sha256}=Object.fromEntries(new FormData(e.currentTarget)) as Record<string,string>;
                    const revision=data.rollouts.find(r=>r.group===group.trim() && r.ring===ring)?.revision??0;
                    void save("rollout",{group,ring,revision,action:"approve",release:{version,sha256:sha256.toLowerCase()}},
                        "Approve "+version+" for "+group+" / "+ring+"? Matching agents will restart.");
                }}>
                    <input required className="field" name="group" aria-label="Release group" maxLength={48} placeholder="Group"/>
                    <select className="field" name="ring" aria-label="Release ring">{rings.slice(1).map(r=><option key={r}>{r}</option>)}</select>
                    <input required className="field" aria-label="Release version" name="version" placeholder="2.1.0"/>
                    <input required className="field flex-1 min-w-40" name="sha256" aria-label="MSI SHA-256" placeholder="MSI SHA-256" pattern="[a-fA-F0-9]{64}"/>
                    <button className="primary">Approve release</button>
                </form>
                {data.rollouts.map(r=><div key={r._id} className="record space-y-2">
                    <strong>{r.group} / {r.ring} · {r.current?.version??"Stopped"}</strong>
                    <p className="muted break-all">{r.current?.sha256}</p>
                    {["stop","rollback"].map(action=><button key={action} className="control mr-2"
                        disabled={action==="stop"?!r.current:!r.previous}
                        onClick={()=>save("rollout",{action,group:r.group,ring:r.ring,revision:r.revision},
                        action+" "+r.group+" / "+r.ring+"? Already started installs cannot be cancelled.")}>
                        {action==="stop"?"Stop rollout":"Roll back to "+(r.previous?.version??"—")}</button>)}
                    <details><summary>Release history</summary>{r.history.map(h=><p className="break-all" key={h.at}>{exact(h.at)} · {h.actor} · {h.action} {h.current?.version} {h.current?.sha256}</p>)}</details>
                </div>)}
            </section>
            <section className="panel">
                <h2 className="text-xl p-5">Agent health</h2>
                {!data.devices.length && <Empty>No devices match these filters.</Empty>}
                {data.devices.map(d=><div className="record space-y-2" key={d._id}>
                    <strong className="break-all">{d.hostname||d.deviceId} · {d.agentVersion} · {d.retiredAt?"Retired":d.health}</strong>
                    <p className="muted">Last contact {exact(d.lastSeen)} · Queue {d.storage?.pending??"—"} pending / {d.storage?.held??"—"} held {d.storage?.reason}</p>
                    <p>Update: {d.deploymentStatus?.state??"Not reported"} {d.deploymentStatus?.target} · Config {d.deploymentStatus?"r"+d.deploymentStatus.configRevision:"unknown"}</p>
                    {d.isActive && <form className="flex flex-wrap items-center gap-2" key={d.fleetGroup+":"+d.ring} onSubmit={e=>{
                        e.preventDefault();
                        const values=Object.fromEntries(new FormData(e.currentTarget));
                        void save(d._id,values,"Move "+d.deviceId+" to "+values.group+" / "+values.ring+"? Any active release will apply.",true);
                    }}>
                        <input className="field" required aria-label="Device group" placeholder="Group" name="group" defaultValue={d.fleetGroup} maxLength={48}/>
                        <select className="field" name="ring" aria-label="Device ring" defaultValue={d.ring??"hold"}>{rings.map(r=><option key={r}>{r}</option>)}</select>
                        <button className="control">Apply group</button>
                        <Link className="action" to={"/connectivity/"+d._id}>Diagnostics</Link>
                        <button className="action ml-auto" type="button" onClick={()=>save(d._id+"/retire",{deviceId:d.deviceId},
                            "Permanently retire "+d.deviceId+"? This releases the assignment and invalidates credentials. Uninstall locally after reviewing pending data.")}>Retire device</button>
                    </form>}
                </div>)}
                <Pager {...data} change={go}/>
            </section>
        </fieldset>}
    </div>;
}
