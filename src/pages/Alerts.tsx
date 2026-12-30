import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { SlidersHorizontal } from "lucide-react";
import { Pager, Refresh, Status, Title } from "../components/Operations";
import { api, useReport, type Page } from "../services/operations";
import useAuthStore from "../store/authStore";
import { authHeaders } from "../utils/authHeader";
import { exact } from "../utils/dateTime";

const titles: Record<string, string> = {
    offline: "Device offline", reconnected: "Device reconnected", sync: "Synchronization failure",
    cpu: "High CPU", memory: "High memory", storage: "Low storage",
    expired: "Policy expired", expiring: "Policy expiring",
};
const fields = {
    cpu: ["CPU (%)", 100], memory: ["Memory (%)", 100], freeMiB: ["Minimum free space (MiB)", 1048576],
    backlogMinutes: ["Queue age (minutes)", 1440], policyDays: ["Expiry notice (days)", 365],
} as const;
type Limits = Record<keyof typeof fields, number>;
const colors = {
    critical: "bg-rose-100 text-rose-900", warning: "bg-amber-100 text-amber-900", info: "bg-sky-100 text-sky-900",
};
interface Incident {
    _id: string; source: string; kind: string; detail: string; severity: keyof typeof colors;
    state: string; openedAt: string; policyExpiry?: string; ongoing: boolean;
    acknowledgedAt?: string; acknowledgedBy?: string; resolvedAt?: string; resolvedBy?: string;
    clearance?: string; clearedAt?: string;
}

export default function Alerts() {
    const admin = useAuthStore(s => s.user?.role === "admin");
    const client = useQueryClient();
    const [page, setPage] = useState(1);
    const [severity, setSeverity] = useState("");
    const [state, setState] = useState("");
    const [editing, setEditing] = useState(false);
    const query = useReport<Page<Incident> & { limits: Limits; scannedAt: string | null }>("alerts", {
        page, severity: severity || undefined, state: state || undefined,
    });
    const { data } = query;
    const change = useMutation({
        mutationFn: ({ id, body }: { id: string; body: object }) => api.patch("alerts/" + id, body, authHeaders()),
        onSettled: async (response, _, variables) => {
            if (response && variables.id === "config") setEditing(false);
            await Promise.all(["alerts", "alerts/summary"].map(path =>
                client.invalidateQueries({ queryKey: ["operations", path] })));
        },
    });
    return <div className="space-y-5">
        <Title title="Notification center" detail="Device health, synchronization and policy alerts · Checks every 30 seconds">
            {admin && <button className="control" aria-expanded={editing} onClick={() => setEditing(!editing)}>
                <SlidersHorizontal size={16}/> Thresholds
            </button>}
            <Refresh query={query}/>
        </Title>
        {change.isError && <p role="alert">Could not apply the change. Check the latest status and try again.</p>}
        {change.isSuccess && change.variables.id === "config" && <p role="status">Thresholds saved for the next scan.</p>}
        {editing && admin && data && <form className="panel p-5 space-y-4" onSubmit={event => {
            event.preventDefault();
            const values = new FormData(event.currentTarget);
            change.mutate({ id: "config", body: Object.fromEntries(Object.keys(fields).map(k => [k, Number(values.get(k))])) });
        }}>
            <h2 className="text-lg font-bold">Organization thresholds</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                {(Object.keys(fields) as (keyof Limits)[]).map(key => <label key={key} className="filter">
                    {fields[key][0]}
                    <input className="field" type="number" name={key} required min={1} max={fields[key][1]} defaultValue={data.limits[key]}/>
                </label>)}
            </div>
            <p className="muted">Offline alerts follow the fleet heartbeat timeout. Held records and unverified receipts alert immediately on detection.</p>
            <button className="primary" disabled={change.isPending}>Save thresholds</button>
        </form>}
        {data?.scannedAt && query.dataUpdatedAt - Date.parse(data.scannedAt) > 90000 &&
            <p role="alert" className="panel p-4 text-amber-700 dark:text-amber-300">Alert checks are delayed. Verify the API background job before relying on these results.</p>}
        <section className="panel">
            <div className="p-5 flex flex-wrap gap-4 items-end">
                <label className="filter">Severity
                    <select className="field" value={severity} onChange={e => { setSeverity(e.target.value); setPage(1); }}>
                        <option value="">All severities</option><option value="critical">Critical</option>
                        <option value="warning">Warning</option><option value="info">Info</option>
                    </select>
                </label>
                <label className="filter">Status
                    <select className="field" value={state} onChange={e => { setState(e.target.value); setPage(1); }}>
                        <option value="">All history</option><option value="open">Open</option>
                        <option value="acknowledged">Acknowledged</option><option value="resolved">Resolved</option>
                    </select>
                </label>
                {data && <div className="muted sm:ml-auto">{data.total} records · {data.scannedAt ? "Last scan: " + exact(data.scannedAt) : "Awaiting first scan"}</div>}
            </div>
            <Status query={query}/>
            {data && !data.data.length && <p className="record">No matching notifications.</p>}
            {data?.data.map(row => <article className="record flex flex-wrap gap-4 items-start" key={row._id}>
                <span className={"rounded px-2 py-1 text-xs capitalize font-semibold " + colors[row.severity]}>{row.severity}</span>
                <div className="flex-1 min-w-44 break-words">
                    <h2 className="font-bold text-base">{titles[row.kind]} · {row.source}</h2>
                    <p>{row.detail}{row.policyExpiry && " · Expiry: " + exact(row.policyExpiry)}</p>
                    <p className="muted mt-1"><span className="capitalize">{row.state}</span> · Raised {exact(row.openedAt)}</p>
                    {row.acknowledgedAt && <p className="muted">Acknowledged {exact(row.acknowledgedAt)} by {row.acknowledgedBy}</p>}
                    {row.resolvedAt && <p className="muted">Resolved {exact(row.resolvedAt)} by {row.resolvedBy}</p>}
                    {row.clearance && <p>{row.clearance} · {exact(row.clearedAt)}</p>}
                    {row.ongoing && row.state === "resolved" && <p>Manually resolved · Recovery not yet confirmed</p>}
                </div>
                {row.state !== "resolved" && <div className="flex flex-wrap gap-2">
                    {row.state === "open" && <button className="control" disabled={change.isPending}
                        onClick={() => change.mutate({ id: row._id, body: { action: "acknowledge" } })}>Acknowledge</button>}
                    <button className="primary" disabled={change.isPending}
                        onClick={() => change.mutate({ id: row._id, body: { action: "resolve" } })}>Resolve</button>
                </div>}
            </article>)}
            {data && <Pager page={page} total={data.total} limit={data.limit} change={setPage}/>}
        </section>
    </div>;
}
