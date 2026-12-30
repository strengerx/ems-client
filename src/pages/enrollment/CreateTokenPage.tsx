import { exact } from "../../utils/dateTime";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound } from "lucide-react";
import { generateEToken, type EToken } from "../../services/eToken.service";
import { Title } from "../../components/Operations";

export default function Enrollment() {
    const [issued, set] = useState<EToken | null>(null);
    const [loading, busy] = useState(false);
    const [visible, reveal] = useState(false);
    const [notice, notify] = useState("");
    useEffect(() => {
        if (!issued) return;
        const timer = setTimeout(
            () => {
                set(null);
                notify("Token expired. Generate another if needed.");
            },
            Math.max(0, Date.parse(issued.expiresAt) - Date.now()),
        );
        return () => clearTimeout(timer);
    }, [issued]);
    async function generate() {
        busy(true);
        notify("");
        reveal(false);
        try {
            set((await generateEToken()).data);
        } catch {
            notify("Could not issue a token. Check your connection and permissions.");
        } finally {
            busy(false);
        }
    }
    return (
        <div className="space-y-6">
            <Title
                title="Enroll a device"
                detail="Use one private token per agent. Never share the deployment key through this dashboard."
            />
            <section className="panel p-6 space-y-4">
                <h2>1. Generate a single-use token</h2>
                <p className="muted">
                    Expires after 10 minutes or first use. Leaving the page clears the displayed value, not the
                    server token.
                </p>
                {!issued ? (
                    <button className="primary" disabled={loading} onClick={generate}>
                        <KeyRound size={16} />
                        {loading ? "Generating…" : "Generate token"}
                    </button>
                ) : (
                    <div className="space-y-3">
                        <p>Expires at {exact(issued.expiresAt)}</p>
                        <input
                            aria-label="Enrollment token"
                            className="field w-full font-mono"
                            readOnly
                            type={visible ? "text" : "password"}
                            value={issued.enrollmentToken}
                        />
                        <div className="flex flex-wrap gap-2">
                            <button
                                className="primary"
                                onClick={async () => {
                                    try {
                                        await navigator.clipboard.writeText(issued.enrollmentToken);
                                        notify("Copied to clipboard.");
                                    } catch {
                                        notify("Clipboard unavailable. Reveal and copy manually.");
                                    }
                                }}
                            >
                                Copy token
                            </button>
                            <button className="control" onClick={() => reveal(!visible)}>
                                {visible ? "Hide" : "Reveal"}
                            </button>
                            <button
                                className="control"
                                onClick={() => {
                                    set(null);
                                    notify("Cleared from this page.");
                                }}
                            >
                                Clear
                            </button>
                        </div>
                    </div>
                )}
                <p role="status">{notice}</p>
            </section>
            <section className="panel p-6 space-y-3">
                <h2>2. Register and assign</h2>
                <p className="muted">
                    Set E_TOKEN in the agent’s private configuration and start the agent. After registration,
                    assign the device to an active employee. Activity delivery also requires an approved policy
                    and local participation.
                </p>
                <Link className="action" to="/devices?unassigned=true">
                    Review unassigned devices →
                </Link>
            </section>
        </div>
    );
}
