import { useState } from "react";
import { isAxiosError } from "axios";
import { Download } from "lucide-react";
import { Pager, Refresh, Status, Title } from "../../components/Operations";
import { api, useReport } from "../../services/operations";
import useAuthStore from "../../store/authStore";
import { authHeaders } from "../../utils/authHeader";

type Person = { id: string; name: string };
type Row = { periodStart: string; employeeId: string; employee: string; application: string; ms: number };
type Filters = { from: string; to: string; period: string; employeeId: string };
const day = 86400000;
const date = (ms: number) => new Date(ms).toISOString().slice(0, 10);

function duration(ms: number) {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor(ms / 60000) % 60;
    return [hours && hours + "h", minutes && minutes + "m", (ms % 60000) / 1000 + "s"].filter(Boolean).join(" ");
}

function totals(rows: Row[], key: "application" | "employeeId" | "periodStart") {
    const groups = new Map<string, number>();
    for (const row of rows) groups.set(row[key], (groups.get(row[key]) ?? 0) + row.ms);
    return [...groups].sort((a,b) => key === "periodStart" ? b[0].localeCompare(a[0]) : b[1] - a[1]);
}

function Trend({ rows }: { rows: Row[] }) {
    const periods = totals(rows, "periodStart").reverse();
    const peak = Math.max(...periods.map(([,ms]) => ms));
    return <section className="panel p-5">
        <h2>Observed time by period</h2>
        <p className="muted">UTC start dates ? Only periods with records are shown</p>
        <div className="flex overflow-x-auto gap-2 mt-4 pb-2">
            {periods.map(([start,ms]) => <div key={start} className="flex-1 min-w-24 text-center text-xs tabular-nums">
                <div className="flex flex-col justify-end h-28 gap-1">
                    <span>{duration(ms)}</span>
                    <div className="rounded-t-md bg-blue-500 mx-auto w-3/5 max-w-20 min-h-px" style={{height: (ms/peak)*80+"px"}} />
                </div>
                <div className="border-t border-slate-300 pt-2">{start}</div>
            </div>)}
        </div>
    </section>;
}

function Breakdown({ rows, total }: { rows: Row[]; total: number }) {
    const [view, setView] = useState<"application" | "employeeId" | "periodStart">("application");
    const [page, setPage] = useState(1);
    const groups = totals(rows, view);
    const names = new Map(rows.map(row => [row.employeeId, row.employee]));
    const current = Math.min(page, Math.ceil(groups.length / 12));
    return <section className="panel">
        <div className="flex flex-wrap gap-2 p-4">
            {(["application", "employeeId", "periodStart"] as const).map((key, i) =>
                <button key={key} className={view === key ? "primary" : "control"} aria-pressed={view === key}
                    onClick={() => { setView(key); setPage(1); }}>
                    {["Applications", "Employees", "Periods"][i]}
                </button>)}
        </div>
        <div className="overflow-x-auto">
            <table className="grid-table">
                <thead><tr><th>{view === "periodStart" ? "Period starting (UTC)" : view === "employeeId" ? "Employee" : "Application"}</th>
                    <th>Observed time</th><th>Share</th></tr></thead>
                <tbody>{groups.slice((current-1)*12, current*12).map(([id, ms]) =>
                    <tr key={id}>
                        <td className="break-all font-medium">{view === "employeeId" ? names.get(id) : id}
                            {view === "employeeId" && <div className="muted font-mono">{id.slice(-8)}</div>}</td>
                        <td className="whitespace-nowrap">{duration(ms)}</td>
                        <td className="min-w-32 w-1/3"><div className="flex items-center gap-3">
                            <div className="h-2 flex-1 rounded-full bg-slate-200 dark:bg-slate-700">
                                <div className="h-full rounded-full bg-blue-600" style={{width: ms/total*100+"%"}} />
                            </div>
                            <span>{(ms/total*100).toFixed(1)}%</span>
                        </div></td>
                    </tr>)}</tbody>
            </table>
        </div>
        {groups.length > 12 && <Pager page={current} limit={12} total={groups.length} change={setPage} />}
    </section>;
}

export default function ReportsPage() {
    const admin = useAuthStore(state => state.user?.role === "admin");
    const [filters, setFilters] = useState<Filters>(() => ({
        from: date(Date.now()-6*day), to: date(Date.now()), period: "day", employeeId: "",
    }));
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState("");
    const { from, to, employeeId, period } = filters;
    const params = { from, to, period, employeeId: employeeId || undefined };
    const people = useReport<Person[]>("reports/people", {from,to});
    const result = useReport<{rows: Row[]}>("reports", params);
    const rows = result.data?.rows ?? [];
    const total = rows.reduce((sum, row) => sum + row.ms, 0);
    async function download(format: string) {
        setBusy(true);
        setNotice("");
        try {
            const response = await api.post("reports/export/"+format, null, { ...authHeaders(), params, responseType:"blob", timeout: 45000 });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(response.data);
            link.download = "ems-"+from+"-"+to+"."+format;
            link.click();
            setTimeout(() => URL.revokeObjectURL(link.href), 30000);
        } catch {
            setNotice("Export failed. Check your access or retry in a minute.");
        } finally { setBusy(false); }
    }
    return <div className="space-y-5">
        <Title title="Activity reports" detail="Approved app intervals · UTC dates inclusive · Weeks start Monday">
            <Refresh query={{isFetching: result.isFetching || people.isFetching, refetch: () => Promise.all([result.refetch(), people.refetch()])}} />
            {admin && ["csv","xlsx"].map(format =>
                <button key={format} className="control" disabled={busy || !rows.length || result.isError}
                    onClick={() => download(format)}><Download size={16} />{format === "csv" ? "CSV" : "Excel"}</button>)}
        </Title>
        <form key={JSON.stringify(filters)} className="panel p-5 flex flex-wrap items-end gap-3" onSubmit={e => {
            e.preventDefault();
            const values = new FormData(e.currentTarget);
            const start = String(values.get("from")), end = String(values.get("to"));
            if (start > end || Date.parse(end)-Date.parse(start) >= 366*day) {
                setNotice("Choose 1 to 366 days, with the start date first.");
                return;
            }
            setNotice("");
            setFilters({ from:start, to:end, employeeId:String(values.get("employeeId") || ""), period:String(values.get("period")) });
        }}>
            <label className="filter">From<input className="field" name="from" type="date" min="1970-01-01" required defaultValue={from} /></label>
            <label className="filter">Through<input className="field" name="to" type="date" min="1970-01-01" required defaultValue={to} /></label>
            <label className="filter">Group by<select className="field" name="period" defaultValue={period}>
                <option value="day">Daily</option><option value="week">Weekly</option><option value="month">Monthly</option>
            </select></label>
            <label className="filter min-w-40 flex-1">Employee<select className="field" name="employeeId" defaultValue={employeeId}>
                <option value="">All employees</option>
                {employeeId && !people.data?.some(p => p.id === employeeId) && <option value={employeeId}>{employeeId.slice(-8)}</option>}
                {people.data?.map(p => <option key={p.id} value={p.id}>{p.name} · {p.id.slice(-8)}</option>)}
            </select></label>
            <button disabled={busy} className="primary">Apply report</button>
        </form>
        {notice && <p role="alert" className="text-rose-600">{notice}</p>}
        {people.isError && <p role="alert">Employee list unavailable. <button className="action" onClick={()=>people.refetch()}>Retry list</button></p>}
        <p className="muted">{from} – {to} UTC · {period === "week" ? "Weekly" : period === "month" ? "Monthly" : "Daily"} · {employeeId ? rows[0]?.employee ?? employeeId.slice(-8) : "All employees"}</p>
        {isAxiosError(result.error) && result.error.response?.status === 422 ? <p role="alert">Too many groups. Narrow the dates or choose one employee.</p> : <Status query={result} />}
        {result.isSuccess && (rows.length ? <>
            <div className="grid gap-3 sm:grid-cols-3">
                {[["Observed device time",duration(total)],["Employees with data",new Set(rows.map(row=>row.employeeId)).size],
                    ["Applications used",new Set(rows.map(row=>row.application)).size]].map(([name,value]) =>
                    <div key={name} className="panel p-5"><p className="muted">{name}</p><strong className="block mt-2 text-2xl">{value}</strong></div>)}
            </div>
            <Trend rows={rows} />
            <Breakdown key={JSON.stringify(filters)} rows={rows} total={total} />
        </> : <p className="panel p-6">No approved app intervals for this selection.</p>)}
        <p className="muted">Idle and offline time: unavailable. Gaps are unknown. Concurrent devices add time separately.
            This is not an attendance or productivity measure. Periods show only time inside the selected dates.</p>
    </div>;
}
