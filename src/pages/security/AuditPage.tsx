import { useState } from "react";
import { useReport, type Page } from "../../services/operations";
import { Title, Refresh, Status, Pager } from "../../components/Operations";

interface Event {
    _id: string;
    at: string;
    actor: string;
    target?: string;
    action: string;
    status: number;
}

export default function AuditPage() {
    const [page, go] = useState(1);
    const report = useReport<Page<Event>>("audit", { page, limit: 25 });
    return (
        <div className="space-y-5">
            <Title title="Security history" detail="Administrative changes and sign-ins · Last 90 days">
                <Refresh query={report} />
            </Title>
            <Status query={report} />
            {report.data && (
                <section className="panel">
                    <div className="overflow-x-auto">
                        <table className="grid-table">
                            <thead>
                                <tr>
                                    <th>Local time</th>
                                    <th>Action</th>
                                    <th>Actor ID</th>
                                    <th>Target ID</th>
                                    <th>HTTP status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {report.data.data.map((event) => (
                                    <tr key={event._id}>
                                        <td>{new Date(event.at).toLocaleString()}</td>
                                        <td>{event.action}</td>
                                        <td className="font-mono text-xs">{event.actor}</td>
                                        <td className="font-mono text-xs">{event.target ?? "—"}</td>
                                        <td
                                            className={
                                                event.status >= 400 ? "text-amber-600" : "text-emerald-600"
                                            }
                                        >
                                            {event.status}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {!report.data.total && <p className="record">No events recorded.</p>}
                    <Pager {...report.data} change={go} />
                </section>
            )}
        </div>
    );
}
