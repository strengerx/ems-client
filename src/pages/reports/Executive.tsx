import { confirmAction } from "../../store/confirmation";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Pager, Refresh, Status, Title } from "../../components/Operations";
import { api, useReport } from "../../services/operations";
import { authHeaders } from "../../utils/authHeader";
import useAuthStore from "../../store/authStore";
import { date, duration, exact, exportDate, organizationZone } from "../../utils/dateTime";

const names = { shifts: "Closed shifts", active: "Net attendance", idle: "Declared idle",
    target: "Target time", utilization: "Utilization", apps: "App time" };
type Key = keyof typeof names;
type Values = Record<Key, number | null>;
type Definition = { from: string; to: string; departmentId?: string; period: string;
    compare: string; compareTo?: string; columns: Key[] };
type Saved = { _id: string; name: string; query: Definition; cadence: string; status: string;
    generatedAt?: string; nextAt?: string };
type Row = { name: string; values: Values };
type WindowData = { from: string; to: string; total: Values; departments: (Row & { id: string })[];
    trends: { start: string; values: Values }[]; heat: { name: string; days: number[]; total: number }[] };
type Report = { scope: string; columns: Key[]; current: WindowData; prior: WindowData | null; generatedAt: string };
const keys = Object.keys(names) as Key[];
const formats = ["pdf", "xlsx", "csv"];
const base = "reports/bi/";
const display = (key: Key, n: number | null) => n == null ? "—" : key === "shifts" ? String(n) :
    key === "utilization" ? n.toFixed(1) + "%" : duration(n);
const range = (w: WindowData) => date(w.from) + " – " + date(w.to);
const message = (err: unknown) => isAxiosError(err) && err.response?.data?.message || "Report unavailable. Check access and dates.";

function Matrix({ rows, columns, title }: { rows: (Row & { prior?: Values })[]; columns: Key[]; title: string }) {
    const [page, go] = useState(1);
    const max = columns.map(k => Math.max(1, ...rows.map(r => r.values[k] ?? 0)));
    return <section className="panel">
        <h2 className="text-xl p-5">{title}</h2>
        <div className="overflow-x-auto"><table className="grid-table">
            <thead><tr><th>{title === "Department comparison" ? "Department" : "Period start"}</th>
                {columns.map(k => <th key={k}>{names[k]}</th>)}</tr></thead>
            <tbody>{rows.slice((page-1)*10, page*10).map((r, i) => <tr key={i}>
                <td className="min-w-36">{r.name}</td>
                {columns.map((k,j) => <td className="min-w-32" key={k}>
                    {display(k,r.values[k])}
                    {r.prior && <div className="muted">vs {display(k,r.prior[k])}</div>}
                    {r.values[k] != null && <div className="h-1.5 rounded bg-slate-200 dark:bg-slate-700 mt-1">
                        <div className="h-full rounded bg-teal-500" style={{ width: 100 * r.values[k] / max[j] + "%" }}/>
                    </div>}
                </td>)}
            </tr>)}</tbody>
        </table></div>
        {!rows.length && <p className="record">No departments in this scope.</p>}
        <Pager page={page} total={rows.length} limit={10} change={go}/>
    </section>;
}

function Heatmap({ rows }: { rows: WindowData["heat"] }) {
    const max = Math.max(1, ...rows.flatMap(a => a.days));
    return <section className="panel p-5 space-y-3">
        <h2 className="text-xl">Application usage heatmap</h2>
        <p className="muted">Top 12 applications by confirmed time. Darker cells show more time across all occurrences of that weekday.</p>
        {!rows.length ? <p>No confirmed app intervals.</p> : <div className="overflow-x-auto">
            <table className="w-full text-sm border-separate border-spacing-1 text-center">
                <thead><tr><th className="text-left">Application</th>
                    {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d => <th key={d}>{d}</th>)}</tr></thead>
                <tbody>{rows.map(row => <tr key={row.name}><td className="text-left break-all min-w-32">{row.name}</td>
                    {row.days.map((ms, i) => <td key={i} className="min-w-20 py-2 rounded"
                        style={{ background: ms ? "hsl(190 70% " + (90 - 65 * Math.sqrt(ms / max)) + "%)" : "transparent",
                            color: !ms ? undefined : ms / max > 0.38 ? "white" : "#102437" }}>
                        {ms ? duration(ms) : "—"}
                    </td>)}</tr>)}</tbody>
            </table>
        </div>}
    </section>;
}

function TrendChart({rows,columns}:{rows:WindowData["trends"];columns:Key[]}) {
    const [metric,select] = useState(columns[0]);
    const [cursor,inspect] = useState(rows.length-1);
    if (!rows.length || !columns.length) return null;
    const key = columns.includes(metric) ? metric : columns[0];
    const peak = Math.max(1,...rows.map(r=>r.values[key]??0));
    const index = Math.min(rows.length-1, Math.max(0,cursor));
    const reading = (i:number) => date(rows[i].start)+" · "+display(key,rows[i].values[key]);
    return <section className="panel p-5 space-y-3">
        <div className="flex flex-wrap justify-between items-center gap-3">
            <h2 className="text-xl">Period explorer</h2>
            <select className="field" aria-label="Trend metric" value={key} onChange={e=>select(e.target.value as Key)}>
                {columns.map(k=><option key={k} value={k}>{names[k]}</option>)}
            </select>
        </div>
        <output className="font-medium block">{reading(index)}</output>
        <div aria-hidden className="flex items-end h-36 bg-slate-400/5 border-y border-slate-400/25">
            {rows.map((row,i)=>{
                const value=row.values[key];
                return <div key={row.start} title={reading(i)} className={"flex items-end justify-center h-full flex-1 cursor-crosshair "+(index===i?"bg-teal-500/15":"")}
                    onPointerEnter={()=>inspect(i)} onClick={()=>inspect(i)}>
                    <div className={"rounded-t-sm w-[85%] max-w-16 "+(index===i?"bg-teal-700 dark:bg-teal-200":"bg-teal-500/55")}
                        style={{height:value==null?0:100*value/peak+"%"}}/>
                </div>;
            })}
        </div>
        <input type="range" className="w-full accent-teal-700" aria-label="Inspect period" aria-valuetext={reading(index)}
            min={0} max={rows.length-1} value={index} onChange={e=>inspect(e.target.valueAsNumber)}/>
        <div className="flex justify-between muted"><span>{date(rows[0].start)}</span><span>{date(rows[rows.length-1].start)}</span></div>
    </section>;
}

function Overview({ data }: { data: Report }) {
    const { current, prior, columns } = data;
    const [compare, toggle] = useState(false);
    const window = compare && prior ? prior : current;
    const other = new Map(prior?.departments.map(row => [row.id, row.values]));
    return <>
        <div><h2 className="text-xl">{data.scope} · {range(current)}</h2>
            <p className="muted">{prior && "Compared with " + range(prior) + " · "}Generated {exact(data.generatedAt)}</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">{columns.map(k =>
            <div className="panel p-4" key={k}><p className="muted">{names[k]}</p>
                <strong className="font-display text-2xl">{display(k,current.total[k])}</strong>
                {prior && <p className="muted">vs {display(k,prior.total[k])}</p>}
            </div>)}</div>
        <p className="muted">Utilization is net attendance divided by the target for completed shifts. Open shifts are excluded. App intervals may overlap across devices. Missing readings are not zero.</p>
        <Matrix title="Department comparison" columns={columns}
            rows={current.departments.map(r => ({ ...r, prior: other.get(r.id) }))}/>
        {prior && <div className="flex flex-wrap gap-2">{[false,true].map(flag => <button key={String(flag)}
            className={flag === compare ? "primary" : "control"} aria-pressed={flag === compare} onClick={() => toggle(flag)}>
            {flag ? "Comparison period" : "Current period"}</button>)}</div>}
        <TrendChart key={window.from+columns.join()} columns={columns} rows={window.trends}/>
        <Matrix key={window.from} title="Attendance and utilization trends" columns={columns}
            rows={window.trends.map(r => ({ name: date(r.start), values: r.values }))}/>
        {columns.includes("apps") && <Heatmap rows={window.heat}/>}
    </>;
}

export default function Executive() {
    const admin = useAuthStore(s => s.user?.role === "admin");
    const client = useQueryClient();
    const units = useReport<{_id:string;name:string}[]>("monitoring/operations/departments");
    const saved = useReport<Saved[]>(base + "saved");
    const [draft, set] = useState<Definition>(() => ({ from: exportDate(Date.now()-6*86400000), to: exportDate(Date.now()),
        period: "day", compare: "previous", columns: keys }));
    const [applied, apply] = useState(draft);
    const [name, rename] = useState("");
    const [cadence, schedule] = useState("off");
    const [editing, edit] = useState("");
    const [notice, say] = useState("");
    const [busy, wait] = useState(false);
    const query = useQuery<Report>({
        queryKey: ["operations", base, applied], retry: false,
        queryFn: async ({ signal }) => (await api.post(base + "preview", applied, { ...authHeaders(), signal, timeout: 60000 })).data.data,
    });
    function load(row: Saved) {
        set(row.query); apply(row.query); rename(row.name); edit(row._id); schedule(admin ? row.cadence : "off"); say("");
    }
    async function save(remove?: Saved) {
        if (remove && !await confirmAction("Delete this report, schedule and generated result?")) return;
        wait(true); say("");
        try {
            const body = { name, query: draft, cadence };
            if (remove) await api.delete(base + "saved/" + remove._id, authHeaders());
            else if (editing) await api.patch(base + "saved/" + editing, body, authHeaders());
            else await api.post(base + "saved", body, authHeaders());
            if (!remove) apply(draft);
            if (!remove || editing === remove._id) { edit(""); rename(""); schedule("off"); }
            await client.invalidateQueries({ queryKey: ["operations", base + "saved"] });
            say(remove ? "Report deleted." : "Report saved.");
        } catch (err) { say(message(err)); } finally { wait(false); }
    }
    async function download(format: string, id?: string) {
        wait(true); say("");
        try {
            const path = id ? "saved/" + id + "/" : "export/";
            const response = await api.post(base + path + format, id ? null : applied, { ...authHeaders(), responseType: "blob", timeout: 60000 });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(response.data);
            a.download = response.headers["content-disposition"]?.match(/filename="([^"]+)"/)?.[1] ?? "ems-overview." + format;
            a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        } catch { say("Export unavailable. Refresh the report and check access."); } finally { wait(false); }
    }
    const invalid = !draft.columns.length || !draft.from || !draft.to || draft.from > draft.to ||
        Date.parse(draft.to) - Date.parse(draft.from) >= 366 * 86400000 ||
        (draft.compare === "custom" && (!draft.compareTo || draft.compareTo >= draft.from));
    return <div className="space-y-5">
        <Title title="Executive overview" detail={organizationZone + " · Current department membership and targets · Weeks start Monday"}>
            <Refresh query={query}/>
            {admin && query.data && !query.isError && formats.map(f => <button key={f} className="control" disabled={busy}
                onClick={() => download(f)}>{f === "xlsx" ? "Excel" : f.toUpperCase()}</button>)}
        </Title>
        <section className="panel p-5 space-y-4">
            <h2 className="text-xl">Report builder</h2>
            <div className="flex gap-3 flex-wrap">
                <label className="filter">Department<select aria-label="Department" className="field" value={draft.departmentId ?? ""}
                    onChange={e => set({ ...draft, departmentId: e.target.value || undefined })}>
                    <option value="">All permitted departments</option>
                    {units.data?.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select></label>
                {(["from","to"] as const).map(k => <label key={k} className="filter">{k === "from" ? "From" : "Through"}
                    <input type="date" className="field" value={draft[k]} onChange={e => set({ ...draft, [k]: e.target.value })}/></label>)}
                <label className="filter">Grouping<select className="field" value={draft.period} onChange={e => set({ ...draft, period: e.target.value })}>
                    <option value="day">Daily</option><option value="week">Weekly</option><option value="month">Monthly</option>
                </select></label>
                <label className="filter">Compare with<select className="field" value={draft.compare}
                    onChange={e => { set({ ...draft, compare: e.target.value, compareTo: undefined }); schedule("off"); }}>
                    <option value="previous">Previous equal period</option><option value="custom">Custom end date</option><option value="none">No comparison</option>
                </select></label>
                {draft.compare === "custom" && <label className="filter">Comparison ends<input type="date" className="field"
                    value={draft.compareTo ?? ""} onChange={e => set({ ...draft, compareTo: e.target.value })}/></label>}
            </div>
            <div className="flex flex-wrap gap-4 text-sm">{keys.map(k => <label key={k}>
                <input type="checkbox" checked={draft.columns.includes(k)} onChange={e => set({ ...draft,
                    columns: e.target.checked ? [...draft.columns,k] : draft.columns.filter(v => v !== k) })}/> {names[k]}
            </label>)}</div>
            {invalid && <p role="alert">Choose 1–366 days, at least one metric and an earlier comparison window.</p>}
            <div className="flex flex-wrap gap-3 items-end">
                <button className="primary" disabled={!!invalid || busy} onClick={() => apply(draft)}>Run report</button>
                <label className="filter">Report name<input className="field" maxLength={80} value={name} onChange={e => rename(e.target.value)}/></label>
                {admin && <label className="filter">Generate<select aria-label="Generate" className="field" value={cadence} disabled={draft.compare === "custom"}
                    onChange={e => schedule(e.target.value)}>
                    <option value="off">On demand</option><option value="daily">Daily</option><option value="weekly">Mondays</option><option value="monthly">First of month</option>
                </select></label>}
                <button className="control" disabled={busy || !!invalid || !name.trim()} onClick={() => save()}>{editing ? "Update report" : "Save report"}</button>
                {editing && <button className="action" onClick={() => { edit(""); rename(""); }}>Save as new</button>}
            </div>
            {admin && <p className="muted">Schedules run at 08:00 Asia/Kolkata for the selected number of days ending yesterday. Custom comparisons are on demand only. Updating a report clears its last generated result.</p>}
            {draft !== applied && <p className="muted">Run the report to apply changes to the preview and exports.</p>}
            {notice && <p role="status">{notice}</p>}
            <Status query={units}/><Status query={saved}/>
            {!!saved.data?.length && <details><summary className="cursor-pointer">Saved reports ({saved.data.length})</summary>
                {saved.data.map(r => <div key={r._id} className="record flex flex-wrap gap-3 items-center">
                    <button className="action break-all" onClick={() => load(r)}>{r.name}</button>
                    <span>{r.status}{r.nextAt && " · Next " + exact(r.nextAt)}</span>
                    {admin && r.generatedAt && <><span>Last generated {exact(r.generatedAt)}</span>
                        {formats.map(f => <button key={f} disabled={busy} className="control" onClick={() => download(f,r._id)}>Latest {f.toUpperCase()}</button>)}</>}
                    <button className="action" disabled={busy} onClick={() => save(r)}>Delete</button>
                </div>)}
            </details>}
        </section>
        {query.isError ? <p role="alert" className="panel p-5">{message(query.error)}</p> :
            query.data ? <Overview key={JSON.stringify(applied)} data={query.data}/> : <Status query={query}/>}
    </div>;
}
