import { confirmAction } from "../../store/confirmation";
import { exact } from "../../utils/dateTime";
import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../../services/operations";
import { authHeaders } from "../../utils/authHeader";
import type { IDeviceClientResponse } from "../../types/device";

export default function CredentialActions({ device }: { device: IDeviceClientResponse }) {
    const modal = useRef<HTMLDialogElement>(null);
    const cache = useQueryClient();
    const [issued, setIssued] = useState<{ ticket: string; expiresAt: string } | null>(null);
    const [notice, setNotice] = useState("");
    const [busy, setBusy] = useState(false);
    useEffect(() => {
        if (!issued) return;
        const timer = setTimeout(
            () => {
                setIssued(null);
                setNotice("Ticket expired.");
            },
            Math.max(0, Date.parse(issued.expiresAt) - Date.now()),
        );
        return () => clearTimeout(timer);
    }, [issued]);
    async function perform(action: "revoke" | "recovery-ticket") {
        if (
            action === "revoke" &&
            !await confirmAction(
                "Revoke this device credential and cancel pending recovery tickets? The agent will stop sending data.",
            )
        )
            return;
        setBusy(true);
        setNotice("");
        try {
            const response = await api.post("devices/" + device._id + "/" + action, {}, authHeaders());
            if (action === "revoke") {
                setIssued(null);
                setNotice("Credential revoked.");
                await cache.invalidateQueries({ queryKey: ["operations"] });
            } else if (modal.current?.open) setIssued(response.data.data);
        } catch {
            setNotice("Action failed. Check device status and try again.");
        } finally {
            setBusy(false);
        }
    }
    return (
        <>
            <button className="action block mt-1" onClick={() => modal.current?.showModal()}>
                Credentials
            </button>
            <dialog
                className="panel m-auto p-6 space-y-4 w-[min(94vw,480px)] backdrop:bg-slate-950/40"
                ref={modal}
                aria-label="Device credentials"
                onClose={() => {
                    setIssued(null);
                    setNotice("");
                }}
            >
                <h2 className="break-all">{device.hostname || device.deviceId}</h2>
                <p className="muted">
                    Stop the agent. Run npm run recover:device on the endpoint as the enrolling Windows user.
                    Enter the ticket at the masked prompt, then restart. A new ticket cancels the previous one.
                    The old credential remains valid until replacement or revocation.
                </p>
                {issued && (
                    <>
                        <label className="filter">
                            One-time recovery ticket · expires {exact(issued.expiresAt)}
                            <input
                                type="password"
                                readOnly
                                className="field w-full"
                                value={issued.ticket}
                                onFocus={(e) => e.target.select()}
                            />
                        </label>
                        <button
                            className="control"
                            onClick={async () => {
                                try {
                                    await navigator.clipboard.writeText(issued.ticket);
                                    setNotice("Copied. Clear the clipboard after use.");
                                } catch {
                                    setNotice("Select the ticket field and copy manually.");
                                }
                            }}
                        >
                            Copy ticket
                        </button>
                    </>
                )}
                <p role="status">{notice}</p>
                <div className="flex flex-wrap gap-2">
                    <button
                        className="primary"
                        disabled={busy || Boolean(issued) || !device.isActive}
                        onClick={() => perform("recovery-ticket")}
                    >
                        Issue ticket
                    </button>
                    <button className="control text-rose-600" disabled={busy} onClick={() => perform("revoke")}>
                        Revoke
                    </button>
                    <button className="control" onClick={() => modal.current?.close()}>
                        Close
                    </button>
                </div>
            </dialog>
        </>
    );
}
