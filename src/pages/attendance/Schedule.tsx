import { organizationZone } from "../../utils/dateTime";
import { useState } from "react";

export type Settings = {
    zone:string; start:string; end:string; days:number[]; holidays:string[]; grace:number;
};
import { weekdays } from "./weekdays";

export default function Schedule({settings, defaults, owner, name, personal, busy, save}:{
    settings:Settings; defaults:Settings; owner:string; name:string; personal:boolean; busy:boolean;
    save:(owner:string, settings:Settings|null)=>void;
}) {
    const [global,setGlobal] = useState(!personal);
    const value = global ? defaults : settings;
    const [problem,setProblem] = useState("");
    return <details className="panel p-5">
        <summary className="cursor-pointer font-semibold">Shift & holiday settings</summary>
        <label className="filter mt-4">Apply to
            <select className="field" value={global?"default":"personal"} onChange={e=>{setGlobal(e.target.value==="default");setProblem("");}}>
                <option value="default">Organization default</option>
                <option value="personal">{name} only</option>
            </select>
        </label>
        <form className="mt-4 space-y-4" key={JSON.stringify(value)+global} onSubmit={e=>{
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const next = {zone:String(form.get("zone")).trim(),start:String(form.get("start")),end:String(form.get("end")),
                grace:Number(form.get("grace")),days:form.getAll("days").map(Number),
                holidays:[...new Set(String(form.get("holidays")).split(/[,\s]+/).filter(Boolean))]};
            if (!next.days.length || next.start===next.end) return setProblem("Choose working days and different start and end times.");
            setProblem("");
            save(global?"default":owner,next);
        }}>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <label className="filter">Time zone<input className="field" name="zone" list="zones" defaultValue={value.zone} required /></label>
                <datalist id="zones">{Array.from(new Set([organizationZone,"UTC",...Intl.supportedValuesOf("timeZone")])).map(z=><option key={z} value={z}/>)}</datalist>
                <label className="filter">Shift start<input className="field" type="time" name="start" defaultValue={value.start} required /></label>
                <label className="filter">Shift end<input className="field" type="time" name="end" defaultValue={value.end} required /></label>
                <label className="filter">Arrival grace (minutes)<input className="field" name="grace" type="number" min="0" max="120" defaultValue={value.grace} required /></label>
            </div>
            <div className="flex gap-4 flex-wrap">{weekdays.map((day,i)=><label key={day} className="text-sm">
                <input type="checkbox" name="days" value={i+1} defaultChecked={value.days.includes(i+1)}/> {day}</label>)}</div>
            <label className="filter">Holidays · YYYY-MM-DD, separated by commas
                <textarea name="holidays" className="field" defaultValue={value.holidays.join(", ")} /></label>
            <p className="muted">An earlier end time means an overnight shift. Personal schedules replace assigned shifts. Organization holidays and approved leave still apply. Named default shifts take precedence over this fallback. Saved changes apply to new check-ins.</p>
            {problem && <p role="alert">{problem}</p>}
            <div className="flex gap-3 flex-wrap">
                <button className="primary" disabled={busy}>Save schedule</button>
                {!global && personal && <button type="button" className="control" disabled={busy} onClick={()=>save(owner,null)}>Use organization default</button>}
            </div>
        </form>
    </details>;
}
