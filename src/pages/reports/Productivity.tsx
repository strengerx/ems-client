import { useState } from "react";
import { Pager, Refresh, Status, Title } from "../../components/Operations";
import { api, useReport } from "../../services/operations";
import useAuthStore from "../../store/authStore";
import { authHeaders } from "../../utils/authHeader";
import { date, duration, exportDate, organizationZone } from "../../utils/dateTime";
import ProductivityRules from "./ProductivityRules";
import { labels, type Classification } from "./classifications";

type Subject = { employeeId?: string; departmentId?: string };
type Params = Subject & { from: string; to: string; period: string };
type Entry = { _id: string; name: string };
type Split = Record<Classification, number>;
type Period = Split & { start: string; observed: number | null; active: number | null; idle: number | null;
    breaks: number | null; target: number | null; shifts: number; open: number };
type Report = { minutes: number; totals: Split; periods: Period[];
    apps: { name: string; category: string; classification: Classification; ms: number }[] };
const colors = { productive: "bg-teal-500", neutral: "bg-blue-500", unproductive: "bg-amber-500", unclassified: "bg-slate-400" };

function Applications({ apps }: { apps: Report["apps"] }) {
    const [page, go] = useState(1);
    const [filter, choose] = useState("");
    const filtered = apps.filter(a => !filter || a.category === filter);
    const total = apps.reduce((sum, a) => sum + a.ms, 0);
    return <section className="panel p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl">Application breakdown</h2>
            <select className="field" aria-label="Filter category" value={filter} onChange={e => { choose(e.target.value); go(1); }}>
                <option value="">All categories</option>
                {[...new Set(apps.map(a => a.category))].sort().map(c => <option key={c}>{c}</option>)}
            </select>
        </div>
        {!apps.length && <p className="muted">No confirmed application intervals for these dates.</p>}
        {filtered.slice((page - 1) * 10, page * 10).map(a => <div key={a.name} className="space-y-1">
            <div className="flex flex-wrap justify-between gap-2 text-sm">
                <span className="break-all">{a.name} · {a.category} · {a.classification}</span>
                <span>{duration(a.ms)} · {(100 * a.ms / total).toFixed(1)}% of app time</span>
            </div>
            <div className="h-2 rounded bg-slate-200 dark:bg-slate-700">
                <div className={"h-full rounded " + colors[a.classification]} style={{ width: 100 * a.ms / total + "%" }}/>
            </div>
        </div>)}
        <Pager page={page} total={filtered.length} limit={10} change={go}/>
    </section>;
}

function Results({ params }: { params: Params }) {
    const query = useReport<Report>("productivity", params);
    const allowed = useAuthStore(s => s.user?.role !== "manager");
    const [page, go] = useState(1);
    const [busy, setBusy] = useState(false);
    const [problem, warn] = useState("");
    async function download(format: string) {
        setBusy(true); warn("");
        try {
            const response = await api.post("productivity/export/" + format, null,
                { ...authHeaders(), params, responseType: "blob", timeout: 45000 });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(response.data);
            link.download = "productivity-" + params.from + "-" + params.to + "." + format;
            link.click();
            setTimeout(() => URL.revokeObjectURL(link.href), 30000);
        } catch { warn("Export failed. Check access or narrow the date range."); }
        finally { setBusy(false); }
    }
    const data = query.data;
    if (!data || query.isError) return <Status query={query}/>;
    const periods = [...data.periods].reverse();
    const total = Object.values(data.totals).reduce((a, b) => a + b, 0);
    return <>
        <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl">App time by classification</h2>
            <div className="flex flex-wrap gap-2">
                <Refresh query={query}/>
                {allowed && ["csv", "xlsx"].map(f => <button key={f} className="control" disabled={busy}
                    onClick={() => download(f)}>{f === "csv" ? "Summary CSV" : "Summary Excel"}</button>)}
            </div>
        </div>
        {problem && <p role="alert">{problem}</p>}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {labels.map(k => <div className="panel p-4" key={k}>
                <div className="capitalize text-sm"><span className={"inline-block size-2 rounded-full mr-2 " + colors[k]}/>{k}</div>
                <strong className="font-display text-2xl">{duration(total ? data.totals[k] : null)}</strong>
                {total > 0 && <span className="muted ml-2">{(100 * data.totals[k] / total).toFixed(1)}%</span>}
            </div>)}
        </div>
        <section className="panel">
            <div className="p-5 space-y-2">
                <h2 className="text-xl">{params.period === "week" ? "Weekly trends" : "Daily trends"}</h2>
                <p className="muted">Target: {duration(data.minutes * 60000)} per completed shift. Active is checked-in time minus declared idle pauses and breaks, not keyboard activity. Open shifts are excluded. Weeks start Monday.</p>
                <p className="muted">App intervals can overlap across devices. Missing data is not idle time. Exports contain period totals only, without names or apps.</p>
            </div>
            <div className="overflow-x-auto">
                <table className="grid-table">
                    <thead><tr><th>Start</th><th>Active / target</th><th>Idle</th><th>Breaks</th><th>App mix</th>
                        {labels.map(k => <th key={k} className="capitalize">{k}</th>)}</tr></thead>
                    <tbody>{periods.slice((page - 1) * 10, page * 10).map(p => <tr key={p.start}>
                        <td className="whitespace-nowrap">{date(p.start)}{p.open > 0 && <p className="muted">{p.open} open</p>}</td>
                        <td className="whitespace-nowrap">{duration(p.active)} / {duration(p.target)}
                            {p.target != null && p.active != null && <p className="muted">{Math.round(100 * p.active / p.target)}% of target</p>}</td>
                        <td>{duration(p.idle)}</td><td>{duration(p.breaks)}</td>
                        <td>{p.observed ? <div className="flex w-28 rounded overflow-hidden h-3">
                            {labels.map(k => <div key={k} className={colors[k]} style={{ width: 100 * p[k] / (p.observed || 1) + "%" }}/>)}
                        </div> : "—"}</td>
                        {labels.map(k => <td key={k}>{duration(p.observed ? p[k] : null)}</td>)}
                    </tr>)}</tbody>
                </table>
            </div>
            <Pager page={page} total={periods.length} limit={10} change={go}/>
        </section>
        <Applications key={data.apps.map(a => a.category).join("|")} apps={data.apps}/>
    </>;
}

function Directory({ select, admin }: { select: (value: Subject) => void; admin: boolean }) {
    const [search, find] = useState("");
    const [scope, setScope] = useState("");
    const people = useReport<Entry[]>("attendance/people", { q: search });
    const teams = useReport<Entry[]>("monitoring/operations/departments");
    function choose(value: string) {
        setScope(value);
        select(!value ? {} : value.startsWith("d:") ? { departmentId: value.slice(2) } : { employeeId: value.slice(2) });
    }
    return <>
        {admin && <ProductivityRules departments={teams.data ?? []}/>}
        <section className="panel p-5 flex flex-wrap items-end gap-3">
            <form className="flex flex-wrap gap-2" onSubmit={e => {
                e.preventDefault(); choose(""); find(String(new FormData(e.currentTarget).get("q")).trim());
            }}>
                <input name="q" maxLength={100} className="field" aria-label="Search employee" placeholder="Search employee"/>
                <button className="control">Find</button>
            </form>
            <label className="filter flex-1 min-w-40">Report subject
                <select className="field" value={scope} onChange={e => choose(e.target.value)}>
                    <option value="">Choose employee or department</option>
                    <optgroup label="Departments">{teams.data?.map(t => <option key={t._id} value={"d:" + t._id}>{t.name}</option>)}</optgroup>
                    <optgroup label="Employees">{people.data?.map(p => <option key={p._id} value={"e:" + p._id}>{p.name} · {p._id.slice(-6)}</option>)}</optgroup>
                </select>
            </label>
            <Status query={teams}/><Status query={people}/>
        </section>
    </>;
}

export default function Productivity() {
    const user = useAuthStore(s => s.user);
    const self = user?.role === "employee";
    const [subject, select] = useState<Subject>({});
    const [range, setRange] = useState(() => ({ from: exportDate(Date.now() - 6 * 86400000), to: exportDate(Date.now()), period: "day" }));
    const params = { ...range, ...(self ? { employeeId: user._id } : subject) };
    const valid = range.from && range.to && range.from <= range.to && Date.parse(range.to) - Date.parse(range.from) < 366 * 86400000;
    return <div className="space-y-5">
        <Title title={self ? "My insights" : "Productivity"} detail={organizationZone + " · Current rules and department membership · App classifications describe usage, not employee performance."}/>
        {!self && <Directory admin={user?.role === "admin"} select={select}/>}
        <section className="panel p-5 flex flex-wrap gap-3">
            {(["from", "to"] as const).map(k => <label key={k} className="filter">{k === "from" ? "From" : "Through"}
                <input type="date" className="field" value={range[k]} onChange={e => setRange({ ...range, [k]: e.target.value })}/></label>)}
            <label className="filter">Group by<select className="field" value={range.period} onChange={e => setRange({ ...range, period: e.target.value })}>
                <option value="day">Daily</option><option value="week">Weekly</option>
            </select></label>
        </section>
        {!valid ? <p role="alert">Choose 1–366 days, start date first.</p> :
            (params.employeeId || params.departmentId) && <Results key={JSON.stringify(params)} params={params}/>}
    </div>;
}
