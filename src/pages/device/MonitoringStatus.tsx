import type { Snapshot } from "./useMonitoringStatus";

export default function MonitoringStatus({snapshot:s}:{snapshot?:Snapshot}) {
    if (!s) return <span className="muted">Status unavailable</span>;
    return <div className="text-xs min-w-48 space-y-1">
        {s.app && <strong className="block text-sm text-teal-700 dark:text-teal-300 break-all">{s.app}</strong>}
        {!s.app && s.visibility && <p className="font-medium">{s.visibility}</p>}
        <p>Collection: {s.collection}</p>
        <p>Authorization: {s.authorization}</p>
        <p>Delivery: {s.delivery}</p>
    </div>;
}
