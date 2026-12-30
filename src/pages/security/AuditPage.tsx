import RecordTable from "../../components/RecordTable";
import { auditTime } from "../../utils/dateTime";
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
                    <RecordTable key={page} rows={report.data.data} label="Security events" columns={[
                        {label:"UTC timestamp",value:e=>auditTime(e.at),className:"font-mono"},
                        {label:"Action",value:e=>e.action,facet:true},
                        {label:"Actor ID",value:e=>e.actor,className:"font-mono text-xs"},
                        {label:"Target ID",value:e=>e.target??"—",className:"font-mono text-xs"},
                        {label:"HTTP status",value:e=>e.status,facet:true,cell:e=><span className={e.status>=400?"text-amber-700 dark:text-amber-300":"text-emerald-700 dark:text-emerald-300"}>{e.status}</span>},
                    ]}/>
                    <Pager {...report.data} change={go} />
                </section>
            )}
        </div>
    );
}
