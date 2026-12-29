import { Link } from "react-router-dom";
import { ArrowLeft, RefreshCcw, Terminal, AlertTriangle } from "lucide-react";

const NotFound = () => {
    return (
        <div className="min-h-svh w-full bg-slate-50 dark:bg-[#0F172A] flex items-center justify-center p-6 md:p-12 transition-colors duration-200">
            <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">

                {/* LEFT COLUMN: Deep Context & Brand Trace (5 Cols) */}
                <div className="lg:col-span-5 space-y-6 text-center lg:text-left">
                    <div className="inline-flex items-center gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/30 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
                        <AlertTriangle size={14} />
                        Routing Exception
                    </div>

                    <div className="space-y-2">
                        <h1 className="text-8xl font-black tracking-tight text-slate-900 dark:text-white leading-none">
                            404
                        </h1>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 tracking-tight">
                            Lost in System Space
                        </h2>
                    </div>

                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-md mx-auto lg:mx-0">
                        The resource path you specified target-mapped a location that either never existed or was safely deprecated during an active infrastructure pass.
                    </p>

                    <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                        <Link
                            to="/"
                            className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 text-sm font-semibold text-white shadow-xs transition-all active:scale-[0.99]"
                        >
                            <ArrowLeft size={15} />
                            Dashboard Return
                        </Link>

                        <button
                            onClick={() => window.location.reload()}
                            className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 text-sm font-semibold shadow-2xs transition-all active:scale-[0.99] cursor-pointer"
                        >
                            <RefreshCcw size={13} />
                            Retry Handshake
                        </button>
                    </div>
                </div>

                {/* RIGHT COLUMN: Terminal Trace & Diagnostics (7 Cols) */}
                <div className="lg:col-span-7 w-full bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden">

                    {/* Fake Terminal Header */}
                    <div className="px-4 py-3 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            <span className="h-3 w-3 rounded-full bg-rose-400 dark:bg-rose-500/40 block" />
                            <span className="h-3 w-3 rounded-full bg-amber-400 dark:bg-amber-500/40 block" />
                            <span className="h-3 w-3 rounded-full bg-emerald-400 dark:bg-emerald-500/40 block" />
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] font-mono font-medium text-slate-400 dark:text-slate-500">
                            <Terminal size={12} />
                            diagnostics_trace.log
                        </div>
                    </div>

                    {/* Fake Terminal Workspace */}
                    <div className="p-6 font-mono text-xs space-y-4 bg-slate-950 text-slate-300 overflow-x-auto selection:bg-blue-500/30">
                        <div className="flex items-start gap-2">
                            <span className="text-slate-500 shrink-0">01</span>
                            <span className="text-emerald-400"># System diagnostic pass initiated...</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <span className="text-slate-500 shrink-0">02</span>
                            <span>HOST: <span className="text-purple-400">{window.location.host}</span></span>
                        </div>
                        <div className="flex items-start gap-2">
                            <span className="text-slate-500 shrink-0">03</span>
                            <span>BAD_ROUTE: <span className="text-rose-400 break-all">{window.location.pathname}</span></span>
                        </div>
                        <div className="flex items-start gap-2">
                            <span className="text-slate-500 shrink-0">04</span>
                            <span className="text-amber-400">WARN: Client attempted dynamic mounting inside void sector.</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <span className="text-slate-500 shrink-0">05</span>
                            <span>STATUS_CODE: <span className="text-rose-500 font-bold">404_NOT_FOUND</span></span>
                        </div>
                        <div className="flex items-start gap-2 border-t border-slate-800 pt-3 mt-2">
                            <span className="text-slate-500 shrink-0">06</span>
                            <span className="text-slate-400 animate-pulse">▋ Suggestion: Use layout actions on the left or audit routing configurations.</span>
                        </div>
                    </div>

                    {/* Operational Footer Bar */}
                    <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 font-medium">
                        <span className="flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping" />
                            System Monitoring Active
                        </span>
                        <span>v4.0.0-stable</span>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default NotFound;
