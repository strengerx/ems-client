import RecordTable from "../../components/RecordTable";
import { confirmAction } from "../../store/confirmation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { authHeaders } from "../../utils/authHeader";
import { api, type Page, useReport } from "../../services/operations";
import { Pager, Refresh, Status, Title } from "../../components/Operations";
import type { Employee } from "../../types/employee";

export default function EmployeesPage() {
    const client=useQueryClient();
    const departments=useReport<{_id:string;name:string}[]>("monitoring/operations/departments");
    const [saving,setSaving]=useState(false);
    async function saveDepartment(path:string,body:object) {
        setSaving(true);
        try {
            if(path==="departments") await api.post(path,body,authHeaders());
            else await api.patch(path,body,authHeaders());
            await client.invalidateQueries({queryKey:["operations"]});
            setNotice("Department saved.");
            return true;
        } catch { setNotice("Could not save department. Check access and try again."); return false; }
        finally { setSaving(false); }
    }
    const [page, go] = useState(1);
    const [notice, setNotice] = useState("");
    async function revoke(person: Employee) {
        if (!await confirmAction("Sign out all sessions for " + person.email + "?")) return;
        try {
            await api.post("employees/" + person._id + "/revoke-sessions", {}, authHeaders());
            setNotice("Sessions revoked for " + person.name + ".");
        } catch {
            setNotice("Could not revoke sessions.");
        }
    }
    const [q, search] = useState("");
    const result = useReport<Page<Employee>>("employees", { q: q || undefined, page, limit: 20 });
    return (
        <div className="space-y-5">
            <Title title="Employees" detail="Only active accounts can be assigned to a device.">
                <Refresh query={result} />
                <Link className="primary" to="/employees/new">
                    Add employee
                </Link>
            </Title>
            <details className="panel p-4">
                <summary className="cursor-pointer font-medium">Add department</summary>
                <form className="flex flex-wrap gap-2 mt-3" onSubmit={async e=>{
                    e.preventDefault();
                    const form=e.currentTarget;
                    const name=String(new FormData(form).get("name")).trim();
                    if(name && await saveDepartment("departments",{name})) form.reset();
                }}>
                    <input className="field" name="name" aria-label="Department name" required maxLength={80} placeholder="Department name"/>
                    <button className="primary" disabled={saving}>Create department</button>
                </form>
            </details>
            <Status query={departments}/>
            <section className="panel">
                <form
                    className="p-5 flex flex-wrap gap-2"
                    onSubmit={(e) => {
                        e.preventDefault();
                        go(1);
                        search(String(new FormData(e.currentTarget).get("q")).trim());
                    }}
                >
                    <input
                        className="field flex-1"
                        name="q"
                        aria-label="Search employees"
                        placeholder="Name or email"
                        maxLength={100}
                    />
                    <button className="control">Search</button>
                    <button
                        className="control"
                        type="reset"
                        onClick={() => {
                            go(1);
                            search("");
                        }}
                    >
                        Reset
                    </button>
                </form>
                <p role="status" className="px-5">
                    {notice}
                </p>
                <Status query={result} />
                {result.data && (
                    <>
                        <p className="muted px-5 pb-4">
                            {result.data.total} matching {result.data.total === 1 ? "account" : "accounts"}
                        </p>
                        <RecordTable key={page+":"+q} rows={result.data.data} label="Employee accounts" columns={[
                            {label:"Name",value:p=>p.name,cell:p=><Link className="action" to={"/analytics?employeeId="+p._id}>{p.name}</Link>},
                            {label:"Email",value:p=>p.email},
                            {label:"Department",facet:true,value:p=>departments.data?.find(d=>d._id===p.departmentId)?.name??"No department",
                                cell:person=><select className="field max-w-48" aria-label={"Department for "+person.name}
                                                disabled={saving || !departments.data} value={person.departmentId??""}
                                                onChange={e=>saveDepartment("employees/"+person._id,{departmentId:e.target.value||null})}>
                                                <option value="">No department</option>
                                                {departments.data?.map(d=><option key={d._id} value={d._id}>{d.name}</option>)}
                                            </select>},
                            {label:"Role",value:p=>p.role,facet:true,className:"capitalize"},
                            {label:"Account",value:p=>p.active?"Active":"Inactive",facet:true},
                            {label:"Sessions",sortable:false,value:()=>"",cell:p=><>
                                <Link className="action block" to={"/workforce?profile="+p._id}>Manage profile</Link>
                                <button className="action" onClick={()=>revoke(p)}>Sign out all</button>
                            </>},
                        ]}/>
                        <Pager {...result.data} change={go} />
                    </>
                )}
            </section>
        </div>
    );
}
