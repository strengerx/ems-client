import { useState } from "react";
import { Link } from "react-router-dom";
import { authHeaders } from "../../utils/authHeader";
import { api, type Page, useReport } from "../../services/operations";
import { Pager, Refresh, Status, Title } from "../../components/Operations";
import type { Employee } from "../../types/employee";

export default function EmployeesPage() {
    const [page, go] = useState(1);
    const [notice, setNotice] = useState("");
    async function revoke(person: Employee) {
        if (!confirm("Sign out all sessions for " + person.email + "?")) return;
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
                        <div className="overflow-x-auto">
                            <table className="grid-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Account</th>
                                        <th>Sessions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {result.data.data.map((person) => (
                                        <tr key={person._id}>
                                            <td className="font-semibold">{person.name}</td>
                                            <td>{person.email}</td>
                                            <td className="capitalize">{person.role}</td>
                                            <td>{person.active ? "Active" : "Inactive"}</td>
                                            <td>
                                                <button className="action" onClick={() => revoke(person)}>
                                                    Sign out all
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <Pager {...result.data} change={go} />
                    </>
                )}
            </section>
        </div>
    );
}
