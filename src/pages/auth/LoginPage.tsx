import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { Eye, EyeOff, ShieldCheck, Mail, Lock, Loader2, Server, Activity, Cpu } from "lucide-react";
import { browserKey } from "../../utils/authHeader";
import axios from "axios";

import useAuthStore from "../../store/authStore";
import type { User } from "../../types/authuser";

interface FormInputs {
    email: string;
    password: string;
    code?: string;
}

interface ResponseData {
    token: string;
    employee: User;
}

interface ApiResponseForLogin {
    status: string;
    message: string;
    code: string | null;
    data: ResponseData;
    errors: null;
    meta: {
        timestamp: string;
    };
}

const API_URL = import.meta.env.VITE_API_URL;

const LoginPage = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [remaining, setRemaining] = useState(0);
    const [retryAt, setRetryAt] = useState(0);
    useEffect(() => {
        if (!retryAt) return;
        const timer = setInterval(() => {
            const seconds = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000));
            setRemaining(seconds);
            if (!seconds) setRetryAt(0);
        }, 1000);
        return () => clearInterval(timer);
    }, [retryAt]);

    const [formData, setFormData] = useState<FormInputs>({ email: "", password: "" });

    const login = useAuthStore((state) => state.login);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (loading || remaining > 0) return;

        try {
            setLoading(true);
            setError("");

            const response = await axios.post<ApiResponseForLogin>(
                `${API_URL}/auth/login`,
                formData, {headers:{"x-ems-browser":browserKey()}}
            );

            const { employee: user, token } = response.data.data;
            login(user, token);
        } catch (err) {
            if (axios.isAxiosError(err)) {
                if (err.response?.status === 429) {
                    const seconds = Number(err.response.headers["retry-after"]);
                    if (Number.isSafeInteger(seconds) && seconds > 0) {
                        setRemaining(seconds);
                        setRetryAt(Date.now() + seconds * 1000);
                    } else {
                        setError("Too many requests. Please wait before signing in again.");
                    }
                } else {
                    setError(err.response?.data?.message || "Could not reach the sign-in service.");
                }
            } else {
                setError("Something went wrong");
            }
        } finally {
            setLoading(false);
        }
    };

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex items-stretch overflow-hidden font-sans relative">

            {/* AMBIENT BACKGROUND GLOWS */}
            <div className="absolute top-0 left-1/4 w-125 h-125 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-150 h-150 bg-indigo-500/5 rounded-full blur-[150px] pointer-events-none" />

            {/* LEFT WALLPANEL: SYSTEM telemetry & BRAND OVERVIEW */}
            <div className="hidden lg:flex lg:w-[45%] bg-slate-900/40 border-r border-slate-800/60 p-16 flex-col justify-between relative backdrop-blur-md">
                <div className="space-y-12">
                    {/* Upper Telemetry Pill */}
                    <div className="inline-flex items-center gap-2 rounded-full bg-slate-800/50 border border-slate-700/50 px-3 py-1 text-xs font-medium text-slate-300 backdrop-blur-xs">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        Restricted workspace
                    </div>

                    <div className="space-y-6">
                        <h1 className="text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-linear-to-r from-white via-slate-200 to-slate-400">
                            EMS Operations
                        </h1>
                        <p className="text-slate-400 leading-relaxed text-base max-w-md">
                            Check device connectivity, review synchronization issues and find activity records.
                        </p>
                    </div>

                    {/* Infrastructure Blueprint Cards */}
                    <div className="grid gap-4 max-w-sm">
                        <div className="flex items-center gap-4 rounded-xl border border-slate-800/80 bg-slate-900/50 p-4">
                            <Activity className="h-5 w-5 text-blue-400 shrink-0" />
                            <div>
                                <h4 className="text-sm font-semibold text-slate-200">Device health</h4>
                                <p className="text-xs text-slate-400">Live heartbeats and queue reports</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 rounded-xl border border-slate-800/80 bg-slate-900/50 p-4">
                            <Server className="h-5 w-5 text-indigo-400 shrink-0" />
                            <div>
                                <h4 className="text-sm font-semibold text-slate-200">Activity history</h4>
                                <p className="text-xs text-slate-400">Filter by device, application or date</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Lower Hardware Footprint Meta */}
                <div className="flex items-center gap-6 text-xs text-slate-500 border-t border-slate-800/60 pt-6">
                    <div className="flex items-center gap-1.5">
                        <Cpu size={14} />
                        <span>Operations and attendance</span>
                    </div>
                </div>
            </div>

            {/* RIGHT SIDE WORKSPACE: SECURE ENTRY TERMINAL */}
            <div className="flex-1 flex items-center justify-center p-6 md:p-12 z-10">
                <div className="w-full max-w-md space-y-8 animate-fadeIn">

                    {/* Form Layout Core Container */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 shadow-xl backdrop-blur-xl relative">

                        {/* Upper Core Shield Pill */}
                        <div className="mb-8 flex items-center gap-2.5">
                            <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400">
                                <ShieldCheck className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white tracking-tight">Sign in</h2>
                                <p className="text-xs text-slate-400">EMS Operations</p>
                            </div>
                        </div>

                        {/* Login Execution Context Block */}
                        <form onSubmit={handleSubmit} className="space-y-5">

                            {/* Email Module Block */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
                                    Email address
                                </label>
                                <div className="relative">
                                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        autoComplete="username"
                                        placeholder="username@company.com"
                                        className="h-11 w-full rounded-xl border border-slate-800 bg-slate-950/50 pl-10 pr-3.5 text-sm text-slate-100 placeholder-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all duration-200"
                                    />
                                </div>
                            </div>

                            {/* Password Module Block */}
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
                                        Password
                                    </label>
                                </div>
                                <div className="relative">
                                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        placeholder="••••••••"
                                        autoComplete="current-password"
                                        className="h-11 w-full rounded-xl border border-slate-800 bg-slate-950/50 pl-10 pr-10 text-sm text-slate-100 placeholder-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all duration-200"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            <label className="block text-sm text-slate-300">Authenticator code (if enabled)
                                <input name="code" autoComplete="one-time-code" maxLength={64} onChange={handleChange}
                                    placeholder="6 digits or one-use recovery code" className="mt-2 w-full h-11 rounded-xl border border-slate-700 px-3 bg-slate-950 text-white"/>
                                <span className="text-xs">A recovery code removes two-factor authentication. Enrol again after sign-in.</span>
                            </label>
                            {remaining > 0 && (
                                <p role="status" className="text-sm text-amber-300">
                                    Too many requests. Try again in {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}.
                                </p>
                            )}
                            {error && (
                                <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs font-medium text-rose-400 flex items-center gap-2">
                                    <span className="h-1.5 w-1.5 rounded-full bg-rose-400 shrink-0" />
                                    {error}
                                </div>
                            )}

                            {/* Execution Fire Hook Action Button */}
                            <button
                                type="submit"
                                disabled={loading || remaining > 0}
                                className="h-11 w-full mt-2 rounded-xl bg-blue-600 hover:bg-blue-500 font-semibold text-sm text-white shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={16} className="animate-spin" />
                                        <span>Signing in…</span>
                                    </>
                                ) : (
                                    <span>Sign in</span>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Bottom Status Feedback Context line */}
                    <p className="text-center text-xs text-slate-500">
                        Use your organization account to continue.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;