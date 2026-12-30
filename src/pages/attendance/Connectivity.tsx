import { organizationZone, duration, elapsed, tableTime } from "../../utils/dateTime";
import { Link, useParams } from "react-router-dom";
import { Refresh, Status, Title } from "../../components/Operations";
import { useReport } from "../../services/operations";

type Segment = {status:string; start:string; end:string};
export default function Connectivity() {
    const {id} = useParams();
    const result = useReport<Segment[]>("attendance/presence/"+id);
    return <div className="space-y-5">
        <Link className="action" to="/devices">Back to devices</Link>
        <Title title="Connection history" detail={"Last 24 hours · Device "+id}><Refresh query={result}/></Title>
        <p className="muted">{organizationZone}. Offline means a heartbeat timed out or reported offline, not that someone stopped working.</p>
        <Status query={result}/>
        {result.data && <section className="panel overflow-x-auto">
            <div className="flex h-3">{result.data.map(row=><div key={row.start} title={row.status}
                className={row.status==="Online"?"bg-teal-500":row.status==="Offline"?"bg-amber-500":"bg-slate-300"}
                style={{flex:elapsed(row.start,row.end)}}/>)}</div>
            <table className="grid-table"><thead><tr><th>State</th><th>From</th><th>Until</th><th>Duration</th></tr></thead>
                <tbody>{[...result.data].reverse().map(row=><tr key={row.start}>
                    <td>{row.status}</td><td>{tableTime(row.start)}</td><td>{tableTime(row.end)}</td>
                    <td>{duration(elapsed(row.start,row.end))}</td>
                </tr>)}</tbody>
            </table>
        </section>}
    </div>;
}
