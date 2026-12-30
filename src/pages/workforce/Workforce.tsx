import { confirmAction } from "../../store/confirmation";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Pager, Refresh, Status, Title } from "../../components/Operations";
import { api, useReport, type Page } from "../../services/operations";
import { authHeaders } from "../../utils/authHeader";
import useAuthStore from "../../store/authStore";
import { date, exact, organizationZone } from "../../utils/dateTime";
import type { Settings } from "../attendance/Schedule";
import { weekdays } from "../attendance/weekdays";

type Item = { _id: string; name: string };
type Profile = Item & { departmentId?: string; teamId?: string; managerId?: string; shiftId?: string; jobTitle?: string };
type Account = Profile & { role: string; email: string; active: boolean; allDepartments?: boolean };
type Directory = {
    self: Profile; departments: (Item & { teams: Item[] })[]; managers: Profile[]; reports: Profile[];
    settings: { name: string; holidays: string[]; defaultShift?: string };
    shifts: (Item & { settings: Settings })[];
};
type Leave = Item & { owner: string; from: string; to: string; state: string; kind: string };
type Change = { path: string; body: object; create?: boolean };
type Save = (change: Change) => void;
type Props = { org: Directory; save: Save };
const options = (items: Item[]) => items.map(i => <option key={i._id} value={i._id}>{i.name}</option>);
const grid = "grid gap-3 sm:grid-cols-2 xl:grid-cols-3 items-end";

function ProfileForm({ org, save, account }: Props & { account: Account }) {
    const [department, change] = useState(account.departmentId ?? "");
    const group = org.departments.find(d => d._id === department);
    const self = account._id === org.self._id;
    const path = "employees/" + account._id;
    return <section className="panel p-5 space-y-4">
        <h2 className="text-xl">{account.name} · {account.active ? "Active" : "Inactive"}</h2>
        <form className={grid} onSubmit={e => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            save({ path, body: { name: form.get("name"), email: form.get("email"), jobTitle: form.get("jobTitle"),
                departmentId: department || null, teamId: form.get("team") || null, shiftId: form.get("shift") || null,
                managerId: form.get("manager") || null, allDepartments: form.has("global") } });
        }}>
            <label className="filter">Full name<input className="field" name="name" defaultValue={account.name} required/></label>
            <label className="filter">Email<input className="field" name="email" type="email" defaultValue={account.email} required/></label>
            <label className="filter">Job title<input className="field" name="jobTitle" maxLength={100} defaultValue={account.jobTitle}/></label>
            <label className="filter">Department<select className="field" value={department} onChange={e => change(e.target.value)}>
                <option value="">No department</option>{options(org.departments)}
            </select></label>
            <label className="filter">Team<select className="field" key={department} aria-label="Team" name="team" defaultValue={account.teamId ?? ""}>
                <option value="">No team</option>{options(group?.teams ?? [])}
            </select></label>
            {account.role === "employee" && <label className="filter">Reports to<select className="field" key={department} name="manager" aria-label="Reports to" defaultValue={account.managerId ?? ""}>
                <option value="">No manager</option>{options(org.managers.filter(m => m.departmentId === department && department))}
            </select></label>}
            {account.role === "manager" && <label className="text-sm"><input name="global" type="checkbox" defaultChecked={account.allDepartments}/> Allow access across all departments</label>}
            <label className="filter">Assigned shift<select className="field" name="shift" aria-label="Assigned shift" defaultValue={account.shiftId ?? ""}>
                <option value="">Personal schedule or default</option>{options(org.shifts)}
            </select></label>
            <button className="primary">Save profile</button>
        </form>
        {!self && <button className="control" onClick={async ()=>{
                    if (!account.active || await confirmAction("Offboard " + account.name + "? This revokes access, closes any open shift, releases devices and cancels pending leave."))
                save({ path, body: { active: !account.active } });
        }}>{account.active ? "Offboard employee" : "Reactivate account"}</button>}
    </section>;
}

function EditProfile({ id, ...props }: Props & { id: string }) {
    const query = useReport<Account>("employees/" + id);
    return query.data ? <ProfileForm key={JSON.stringify(query.data)} {...props} account={query.data}/> : <Status query={query}/>;
}

function History({ id }: { id: string }) {
    const query = useReport<{ from: string; to: string; actor: string; at: string }[]>("workforce/history/" + id);
    return <section className="panel p-5 space-y-3">
        <h2 className="text-xl">Device assignment history · {id.slice(-6)}</h2>
        <Status query={query}/>
        {query.data?.length === 0 && <p>No recorded reassignments.</p>}
        {query.data?.map((row, i) => <div key={i} className="record break-words">
            <strong>{row.from} → {row.to}</strong><p className="muted">{exact(row.at)} · By {row.actor}</p>
        </div>)}
    </section>;
}

function Configuration({ org, save }: Props) {
    const [id, select] = useState("");
    const shift = org.shifts.find(s => s._id === id);
    const current = shift?.settings;
    return <details className="panel p-5 space-y-5">
        <summary className="cursor-pointer font-semibold">Organization, teams and shifts</summary>
        <form className={grid} key={JSON.stringify(org.settings)} onSubmit={e => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            save({ path: "workforce/settings", body: { name: f.get("name"), defaultShift: f.get("shift") || null,
                holidays: String(f.get("holidays")).split(/[,\s]+/).filter(Boolean) } });
        }}>
            <label className="filter">Organization name<input className="field" name="name" required maxLength={80} defaultValue={org.settings.name}/></label>
            <label className="filter">Default shift<select className="field" name="shift" defaultValue={org.settings.defaultShift ?? ""}>
                <option value="">Attendance default</option>{options(org.shifts)}
            </select></label>
            <label className="filter">Holidays · YYYY-MM-DD, comma separated<textarea className="field" name="holidays" defaultValue={org.settings.holidays.join(", ")}/></label>
            <button className="primary">Save organization</button>
        </form>
        <form className={grid} onSubmit={e => {
            e.preventDefault();
            save({ path: "workforce/teams", create: true, body: Object.fromEntries(new FormData(e.currentTarget)) });
        }}>
            <label className="filter">Parent department<select className="field" required name="departmentId">
                <option value="">Choose department</option>{options(org.departments)}
            </select></label>
            <label className="filter">Team name<input name="name" className="field" required maxLength={80}/></label>
            <button className="control">Create team</button>
        </form>
        <label className="filter max-w-sm">Shift template<select value={id} className="field" onChange={e => select(e.target.value)}>
            <option value="">New shift</option>{options(org.shifts)}
        </select></label>
        <form key={id} className={grid} onSubmit={e => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            save({ path: "workforce/shifts", create: true, body: { id: id || undefined, name: f.get("name"),
                settings: { start: f.get("start"), end: f.get("end"), zone: f.get("zone"), grace: Number(f.get("grace")),
                    days: f.getAll("days").map(Number), holidays: current?.holidays ?? [] } } });
        }}>
            <label className="filter">Shift name<input className="field" name="name" required maxLength={80} defaultValue={shift?.name}/></label>
            <label className="filter">Time zone<input className="field" name="zone" required defaultValue={current?.zone ?? organizationZone}/></label>
            <label className="filter">Grace minutes<input type="number" className="field" min={0} max={120} name="grace" required defaultValue={current?.grace ?? 0}/></label>
            <label className="filter">Start<input className="field" type="time" name="start" required defaultValue={current?.start ?? "09:00"}/></label>
            <label className="filter">End<input className="field" type="time" name="end" required defaultValue={current?.end ?? "17:00"}/></label>
            <div className="flex gap-2 flex-wrap sm:col-span-2">{weekdays.map((day, i) => <label key={day}>
                <input type="checkbox" name="days" value={i+1} defaultChecked={current ? current.days.includes(i+1) : i < 5}/> {day}
            </label>)}</div>
            <button className="primary">{id ? "Update shift" : "Create shift"}</button>
        </form>
        <p className="muted">An earlier end is overnight. Changes affect new check-ins, not recorded shifts.</p>
    </details>;
}

function LeaveDesk({ org, save }: Props) {
    const [page, go] = useState(1);
    const [pending, filter] = useState(false);
    const result = useReport<Page<Leave>>("workforce/leave", { page, pending: pending ? "yes" : undefined });
    return <section className="panel">
        <div className="p-5 space-y-4">
            <h2 className="text-xl">Leave requests</h2>
            <form className="flex flex-wrap gap-3 items-end" onSubmit={e => {
                e.preventDefault();
                save({ path: "workforce/leave", body: Object.fromEntries(new FormData(e.currentTarget)), create: true });
                go(1);
            }}>
                <label className="filter">Leave type<select name="kind" className="field"><option>Annual</option><option>Personal</option><option>Unpaid</option></select></label>
                <label className="filter">First day<input type="date" required name="from" className="field"/></label>
                <label className="filter">Last day<input type="date" required name="to" className="field"/></label>
                <button className="primary">Request leave</button>
            </form>
            <label className="text-sm"><input type="checkbox" checked={pending} onChange={e => { filter(e.target.checked); go(1); }}/> Pending only</label>
        </div>
        <Status query={result}/>
        {result.data?.total === 0 && <p className="record">No matching requests.</p>}
        {result.data?.data.map(row => <article key={row._id} className="record flex flex-wrap gap-3 items-center justify-between">
            <div><strong>{row.name} · {row.kind}</strong><p>{date(row.from)} – {date(row.to)}</p></div>
            <span>{row.state}</span>
            {row.state === "Pending" && <div className="flex gap-2">
                {(row.owner === org.self._id ? ["Cancelled"] : ["Approved", "Rejected"]).map(state =>
                    <button key={state} className="control" onClick={() => save({ path: "workforce/leave/" + row._id, body: { state } })}>
                        {state === "Cancelled" ? "Cancel request" : state === "Approved" ? "Approve" : "Reject"}
                    </button>)}
            </div>}
        </article>)}
        {result.data && <Pager {...result.data} change={go}/>}
    </section>;
}

export default function Workforce() {
    const [params] = useSearchParams();
    const role = useAuthStore(s => s.user?.role);
    const admin = role === "admin";
    const client = useQueryClient();
    const query = useReport<Directory>("workforce");
    const mutation = useMutation({
        mutationFn: ({ path, body, create }: Change) => create ? api.post(path, body, authHeaders()) : api.patch(path, body, authHeaders()),
        onSuccess: () => client.invalidateQueries({ queryKey: ["operations"] }),
    });
    const org = query.data;
    if (!org || query.isError) return <Status query={query}/>;
    const props = { org, save: mutation.mutate };
    const department = org.departments.find(d => d._id === org.self.departmentId);
    const manager = org.managers.find(m => m._id === org.self.managerId);
    const profile = params.get("profile"), device = params.get("device");
    return <div className="space-y-5">
        <Title title={org.settings.name + " · " + (role === "employee" ? "My workplace" : "Workforce")} detail="Departments, working schedules and leave">
            {admin && <><Link to="/employees" className="control">Manage employees</Link><Link to="/employees/new" className="primary">Add employee</Link></>}
            <Refresh query={query}/>
        </Title>
        {mutation.isError && <p role="alert" className="panel p-4">{isAxiosError(mutation.error) && mutation.error.response?.data?.message || "Could not save. Check your entries and access."}</p>}
        {mutation.isSuccess && <p role="status">Changes saved.</p>}
        <fieldset className="space-y-5 min-w-0" disabled={mutation.isPending}>
            {admin && profile && <EditProfile {...props} id={profile}/>}
            {admin && device && <History id={device}/>}
            {admin && <Configuration {...props}/>}
            <section className="panel p-5 space-y-3">
                <h2 className="text-xl">{org.self.name} · {org.self.jobTitle || role}</h2>
                <p>{department?.name || "No department"} · {department?.teams?.find(t => t._id === org.self.teamId)?.name || "No team"}
                    {manager && " · Reports to " + manager.name}</p>
                {role === "manager" && <p>Direct reports: {org.reports.map(p => p.name).join(", ") || "None"}</p>}
                <p className="muted">Organization holidays: {org.settings.holidays.map(d => date(d)).join(", ") || "None"}</p>
                {role !== "employee" && org.departments.map(d => <p key={d._id} className="break-words"><strong>{d.name}</strong> → {d.teams?.map(t => t.name).join(", ") || "No teams"}</p>)}
                <Link className="action" to="/attendance">View attendance and schedule</Link>
            </section>
            <LeaveDesk {...props}/>
        </fieldset>
    </div>;
}
