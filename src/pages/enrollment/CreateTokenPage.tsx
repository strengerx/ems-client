import { Copy, KeyRound, RefreshCw, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { generateEToken } from "../../services/eToken.service";

const CreateTokenPage = () => {
    const [token, setToken] = useState("");
    const [copied, setCopied] = useState(false);
    const [loading, setLoading] = useState(false);

    const generateToken = async () => {
        try {
            setLoading(true);
            const response = await generateEToken();
            setToken(response.data.enrollmentToken);
            setCopied(false);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const copyToken = async () => {
        if (!token) return;
        await navigator.clipboard.writeText(token);
        setCopied(true);
        setTimeout(() => { setCopied(false); }, 2000);
    };

    return (
        <div className="space-y-6">
            {/* HEADER */}
            <section className="border-b border-slate-200 dark:border-slate-800 pb-5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/50 px-2.5 py-0.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                    Device Enrollment
                </div>

                <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Enrollment Token
                </h1>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
                    Generate a secure enrollment token to register new EMS agents. Each token should only be shared with trusted devices.
                </p>
            </section>

            {/* SECURE INFO BANNER */}
            <section className="rounded-xl border border-emerald-200 dark:border-emerald-800/40 bg-emerald-50/50 dark:bg-emerald-950/20 p-5">
                <div className="flex items-start gap-3.5">
                    <ShieldCheck className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" size={20} />
                    <div>
                        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                            Secure Enrollment
                        </h2>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            Generate a unique enrollment token for installing an EMS Agent. Keep this token private and use it only during device registration.
                        </p>
                    </div>
                </div>
            </section>

            {/* GENERATOR WORKSPACE */}
            <section className="w-full bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
                <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/20">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        Token Operations
                    </h2>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                        Initialize agent provisioning pipelines on demand.
                    </p>
                </div>

                <div className="p-6 flex flex-col gap-6">
                    <div>
                        <button
                            onClick={generateToken}
                            disabled={loading}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 text-sm font-semibold text-white shadow-2xs transition-all active:scale-[0.99] disabled:opacity-60 cursor-pointer"
                        >
                            {loading ? (
                                <RefreshCw className="animate-spin" size={14} />
                            ) : (
                                <KeyRound size={14} />
                            )}
                            {loading ? "Generating..." : "Generate Token"}
                        </button>
                    </div>

                    {token && (
                        <div className="space-y-2 animate-fadeIn">
                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                Secure Token Output
                            </label>

                            <div className="flex flex-col gap-3 sm:flex-row">
                                <input
                                    readOnly
                                    value={token}
                                    className="h-10 flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-3.5 font-mono text-xs text-slate-900 dark:text-slate-100 shadow-inner focus:outline-hidden"
                                />

                                <button
                                    onClick={copyToken}
                                    className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-semibold shadow-2xs transition-all active:scale-[0.99] cursor-pointer ${copied
                                        ? "border-emerald-200 dark:border-emerald-800/50 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400"
                                        : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                                        }`}
                                >
                                    <Copy size={14} />
                                    {copied ? "Copied!" : "Copy"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default CreateTokenPage;
