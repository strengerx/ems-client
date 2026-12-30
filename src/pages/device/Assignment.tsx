import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Employee } from "../../types/employee";
import type { IDeviceClientResponse as Device } from "../../types/device";
import { api, useReport, type Page } from "../../services/operations";
import { authHeaders } from "../../utils/authHeader";
import { Pager, Status } from "../../components/Operations";

export default function Assignment({ device, close }: { device: Device; close: () => void }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [q, search] = useState("");
    const [page, go] = useState(1);
    const [selected, select] = useState(device.employeeId ?? "");
    const [name, setName] = useState(device.hostname ?? "");
    const renamed = name.trim() !== (device.hostname ?? "");
    const reassigned = selected !== (device.employeeId ?? "");
    const employees = useReport<Page<Employee>>("employees", { page, limit: 8, q: q || undefined });
    const cache = useQueryClient();
    const save = useMutation({
        mutationFn: () => api.patch("devices/" + device._id, {
            ...(reassigned ? { employeeId: selected || null } : {}),
            ...(renamed ? { hostname: name.trim() } : {}),
        }, authHeaders()),
        onSuccess: async () => {
            await cache.invalidateQueries({ queryKey: ["operations"] });
            close();
        },
    });
    useEffect(() => {
        const modal = dialog.current!;
        modal.showModal();
        return () => modal.close();
    }, []);
    return (
        <dialog
            ref={dialog}
            aria-labelledby="assignment-title"
            onCancel={(e) => {
                e.preventDefault();
                if (!save.isPending) close();
            }}
            className="panel m-auto w-[min(94vw,480px)] max-h-[90vh] backdrop:bg-slate-950/40"
        >
            <div className="p-5 space-y-3">
                <h2 id="assignment-title">Assign employee</h2>
                <p className="muted break-all">
                    {device.hostname || device.deviceId} · {device.employeeName || "Unassigned"}
                </p>
                <label className="filter">Device name
                    <input className="field w-full" maxLength={80} disabled={save.isPending}
                        placeholder="Optional display name" value={name} onChange={e=>setName(e.target.value)} />
                </label>
                <input
                    disabled={save.isPending}
                    className="field w-full"
                    aria-label="Search employees"
                    placeholder="Search name or email"
                    maxLength={100}
                    value={q}
                    onChange={(e) => {
                        search(e.target.value);
                        go(1);
                        select(device.employeeId ?? "");
                    }}
                />
                <Status query={employees} />
                <fieldset disabled={save.isPending} className="space-y-1">
                    <label className="flex gap-3 p-2">
                        <input type="radio" name="employee" checked={!selected} onChange={() => select("")} />
                        Unassigned
                    </label>
                    {employees.data?.data.map((person) => (
                        <label
                            key={person._id}
                            className="flex gap-3 items-center p-2 rounded-lg hover:bg-blue-500/10"
                        >
                            <input
                                type="radio"
                                name="employee"
                                checked={selected === person._id}
                                disabled={!person.active}
                                onChange={() => select(person._id)}
                            />
                            <span className="text-sm">
                                {person.name}
                                {!person.active && " (inactive)"}
                                <span className="block muted break-all">{person.email}</span>
                            </span>
                        </label>
                    ))}
                </fieldset>
                {employees.data?.total === 0 && <p className="muted">No employees found.</p>}
                {employees.data && (
                    <Pager
                        {...employees.data}
                        change={(n) => {
                            go(n);
                            select(device.employeeId ?? "");
                        }}
                    />
                )}
                {save.isError && <p role="alert">Assignment failed. Check employee status and try again.</p>}
                <div className="flex gap-2 justify-end">
                    <button className="control" disabled={save.isPending} onClick={close}>
                        Cancel
                    </button>
                    <button
                        className="primary"
                        disabled={save.isPending || (!renamed && !reassigned) || (renamed && !name.trim())}
                        onClick={() => save.mutate()}
                    >
                        {save.isPending ? "Saving…" : "Save assignment"}
                    </button>
                </div>
            </div>
        </dialog>
    );
}
