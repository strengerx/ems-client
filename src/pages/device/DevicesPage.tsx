import RelativeTime from "../../components/RelativeTime";
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useReport, type Page } from "../../services/operations";
import type { IDeviceClientResponse as Device } from "../../types/device";
import { Pager, Refresh, Status, Title } from "../../components/Operations";
import useAuthStore from "../../store/authStore";
import { useLiveDeviceStore } from "../../store/useLiveDeviceStore";
import MonitoringStatus from "./MonitoringStatus";
import { useMonitoringStatus } from "./useMonitoringStatus";
import CredentialActions from "./CredentialActions";
import Assignment from "./Assignment";

function Queue({ device }: { device: Device }) {
    const s = device.storage;
    if (!s) return <span className="muted">Not reported</span>;
    const label = s.paused
        ? "Paused"
        : s.metricsUnavailable
          ? "Metrics unavailable"
          : !s.bulkEnabled
            ? "Delivery off"
            : s.held
              ? "Held records"
              : s.pending === undefined
                ? "Not reported"
                : s.pending > 0
                  ? "Queued"
                  : "Queue empty";
    return (
        <div className="min-w-36">
            <strong className={s.paused || s.held || s.metricsUnavailable ? "text-amber-600" : ""}>
                {label}
            </strong>
            {s.unverifiedReceipt && <p className="text-amber-700 dark:text-amber-300">Batch not fully confirmed</p>}
            {s.reason && <span> · {s.reason}</span>}
            <p className="muted">
                {s.pending ?? "—"} pending · {s.held ?? "—"} held
            </p>
            {!!s.oldestPendingAgeMs && (
                <p className="muted">Oldest: {Math.ceil(s.oldestPendingAgeMs / 60000)} min</p>
            )}
            {device.status === "offline" && <small>Last reported</small>}
        </div>
    );
}

export default function DevicesPage() {
    const [params, setParams] = useSearchParams();
    const status = params.get("status") || "";
    const unassigned = params.get("unassigned") === "true";
    const page = Math.max(1, Number.parseInt(params.get("page") || "1") || 1);
    const q = params.get("q") || "";
    const searchForm = useRef<HTMLFormElement>(null);
    const [target, assign] = useState<Device | null>(null);
    const admin = useAuthStore((s) => s.user?.role === "admin");
    const report = useReport<Page<Device>>("devices", {
        q: q || undefined,
        status: status || undefined,
        unassigned: unassigned ? "true" : undefined,
        page,
        limit: 15,
    });
    const monitoring=useMonitoringStatus(report.data?.data.map(d=>d._id)??[]);
    const merge = useLiveDeviceStore((s) => s.mergeSnapshot);
    const live = useLiveDeviceStore((s) => s.devices);
    useEffect(() => {
        if (report.data) merge(report.data.data);
    }, [merge, report.data, report.dataUpdatedAt]);
    function update(key: string, value: string) {
        const next = new URLSearchParams(params);
        if (key !== "page") next.delete("page");
        if (value) next.set(key, value);
        else next.delete(key);
        setParams(next, { replace: true });
    }
    return (
        <div className="space-y-5">
            <Title title="Devices" detail="Online means a recent heartbeat. Live app names also require consent, policy hours and an approved app.">
                <Refresh query={{isFetching:report.isFetching || monitoring.fetching,refetch:()=>Promise.all([report.refetch(),monitoring.refresh()])}} />
                {admin && (
                    <Link className="primary" to="/enrollment-tokens">
                        Enroll device
                    </Link>
                )}
            </Title>
            <section className="panel">
                <div className="p-5 flex flex-wrap items-center gap-3">
                    <form
                        ref={searchForm}
                        key={q}
                        className="flex gap-2 flex-1 min-w-48"
                        onSubmit={(e) => {
                            e.preventDefault();
                            update("q", String(new FormData(e.currentTarget).get("q")).trim());
                        }}
                    >
                        <input
                            className="field flex-1"
                            name="q"
                            defaultValue={q}
                            aria-label="Search devices"
                            maxLength={100}
                            placeholder="Device ID, hostname, user or IP"
                        />
                        <button className="control">Search</button>
                    </form>
                    <select
                        aria-label="Presence"
                        className="field"
                        value={status}
                        onChange={(e) => update("status", e.target.value)}
                    >
                        <option value="">All statuses</option>
                        <option value="online">Online</option>
                        <option value="offline">Offline</option>
                    </select>
                    <label className="flex gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={unassigned}
                            onChange={(e) => update("unassigned", e.target.checked ? "true" : "")}
                        />
                        Unassigned only
                    </label>
                    <button
                        className="action"
                        onClick={() => {
                            searchForm.current?.reset();
                            setParams({});
                        }}
                    >
                        Reset
                    </button>
                </div>
                <Status query={report} />
                {monitoring.unavailable && <p role="status" className="px-5 pb-3 text-amber-700 dark:text-amber-300">
                    Live status unavailable. Metrics and queues are last known values. Retrying automatically.
                </p>}
                {report.data && (
                    <>
                        <p className="muted px-5 pb-4">
                            {report.data.total} devices · Select a device for activity history
                            {monitoring.rows.size>0 && <> · Presence and activity checked every 5s · Offline after {Math.ceil([...monitoring.rows.values()][0].presence.timeoutMs/1000)}s without a heartbeat</>}
                        </p>
                        <div className="overflow-x-auto">
                            <table className="grid-table">
                                <thead>
                                    <tr>
                                        {["Device", "Presence", "Employee", "Live activity", "CPU / memory", "Sync queue"].map(
                                            (h) => (
                                                <th key={h}>{h}</th>
                                            ),
                                        )}
                                    </tr>
                                </thead>
                                <tbody>
                                    {report.data.data.map((snapshot) => {
                                        const d = live.get(snapshot._id) ?? snapshot;
                                        const current=monitoring.rows.get(d._id);
                                        const presence=current?.presence;
                                        const newer=!!d.lastSeen && (!presence?.lastSeen || Date.parse(d.lastSeen)>Date.parse(presence.lastSeen));
                                        const lastSeen=newer ? d.lastSeen : presence?.lastSeen ?? d.lastSeen;
                                        const online=presence && d.isActive && (newer ? d.status==="online" : presence.online);
                                        const label=!d.isActive || presence?.state==="Disabled" ? "Disabled" :
                                            !presence ? monitoring.unavailable?"Unknown":"Checking" :
                                            online ? "online" : "offline";
                                        const percent = (v?: number | null) =>
                                            v == null ? "—" : Math.round(v) + "%";
                                        return (
                                            <tr key={d._id}>
                                                <td>
                                                    <Link
                                                        className="action block break-all min-w-32"
                                                        to={
                                                            "/activities?deviceId=" +
                                                            encodeURIComponent(d.deviceId)
                                                        }
                                                    >
                                                        {d.hostname || d.deviceId}
                                                    </Link>
                                                    <p className="muted">Agent {d.agentVersion}</p>
                                                    <Link className="action" to={"/connectivity/"+d._id}>Connection history</Link>
                                                </td>
                                                <td>
                                                    <strong
                                                        className={
                                                            label === "online"
                                                                ? "text-emerald-600"
                                                                : "text-slate-500"
                                                        }
                                                    >
                                                        {label}
                                                    </strong>
                                                    <p className="muted">
                                                        {lastSeen
                                                            ? <RelativeTime value={lastSeen}/>
                                                            : "Never seen"}
                                                    </p>
                                                </td>
                                                <td>
                                                    <span>{d.employeeName || "Unassigned"}</span>
                                                    {admin && (
                                                        <button
                                                            className="action block mt-1"
                                                            onClick={() => assign(d)}
                                                        >
                                                            {d.employeeId ? "Reassign" : "Assign"}
                                                        </button>
                                                    )}
                                                    {admin && <Link className="action block" to={"/workforce?device="+d._id}>Assignment history</Link>}
                                                    {admin && <CredentialActions device={d} />}
                                                </td>
                                                <td><MonitoringStatus snapshot={label==="Disabled" || (newer && d.status==="offline") ? undefined : current}/></td>
                                                <td className="whitespace-nowrap">
                                                    {percent(d.observedMetrics?.cpu)} /{" "}
                                                    {percent(d.observedMetrics?.memory)}
                                                </td>
                                                <td>
                                                    <Queue device={d} />
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        {!report.data.data.length && <p className="record">No devices match these filters.</p>}
                        <Pager {...report.data} change={(n) => update("page", String(n))} />
                    </>
                )}
            </section>
            {admin && target && <Assignment device={target} close={() => assign(null)} />}
        </div>
    );
}
