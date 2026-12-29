import { useState, type ChangeEvent, type FormEvent } from "react";
import {
    User,
    Mail,
    Lock,
    Shield,
    Eye,
    EyeOff,
    Save,
    RotateCcw,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Info,
    Fingerprint
} from "lucide-react";
import useCreateEmployee from "../../hooks/useCreateEmployee";
import type { IEmployeeInfo } from "../../services/employee.service";
import useAuthStore from "../../store/authStore";

const initialFormState: IEmployeeInfo = {
    name: "",
    email: "",
    password: "",
    role: "",
};

const CreateEmployee = () => {
    const [showPassword, setShowPassword] = useState(false);
    const accessToken = useAuthStore((state) => state.accessToken);
    const [formData, setFormData] = useState<IEmployeeInfo>(initialFormState);

    const [message, setMessage] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    const { mutate, isPending } = useCreateEmployee();

    const handleChange = (
        e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleReset = () => {
        setFormData(initialFormState);
        setMessage(null);
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setMessage(null);

        mutate(
            { employeeInfo: formData, accesstoken: accessToken },
            {
                onSuccess: () => {
                    setMessage({
                        type: "success",
                        text: "Employee identity provisioned successfully into core directory.",
                    });
                    setFormData(initialFormState);
                },
                onError: () => {
                    setMessage({
                        type: "error",
                        text: "Authorization error or duplicate entry detected during record creation.",
                    });
                },
            }
        );
    };

    return (
        <div className="w-full max-w-6xl mx-auto min-h-[calc(100vh-8rem)] flex flex-col lg:flex-row gap-8 items-stretch animate-fadeIn">

            {/* LEFT PROFILE CONTEXT PANEL: Guide & System Requirements (5 Cols wide Equivalent) */}
            <div className="w-full lg:w-5/12 bg-slate-100/70 dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800/40 rounded-2xl p-6 md:p-8 flex flex-col justify-between gap-8">
                <div className="space-y-6">
                    <div>
                        <div className="inline-flex items-center gap-1.5 rounded-md bg-blue-100 dark:bg-blue-950/40 border border-blue-200/30 dark:border-blue-900/20 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider">
                            IAM Directory Management
                        </div>
                        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white md:text-3xl">
                            Provision Identity
                        </h1>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                            Set up corporate credentials, system resource boundaries, and dynamic role contexts for a new operative.
                        </p>
                    </div>

                    {/* Interactive Security Guideline Checkpoints */}
                    <div className="space-y-3.5 pt-2">
                        <div className="flex gap-3 text-xs">
                            <Fingerprint className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                            <div>
                                <span className="font-semibold text-slate-700 dark:text-slate-300 block">Strict Data Isolation</span>
                                <span className="text-slate-400 dark:text-slate-500">Accounts default to minimized scope. Global parameters must be checked manually.</span>
                            </div>
                        </div>
                        <div className="flex gap-3 text-xs">
                            <Info className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                            <div>
                                <span className="font-semibold text-slate-700 dark:text-slate-300 block">Real-time Directory Sync</span>
                                <span className="text-slate-400 dark:text-slate-500">Once committed, access tokens attach immediately across dependent service routers.</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Micro Live Role Context Specifier */}
                <div className="border-t border-slate-200 dark:border-slate-800/80 pt-4 bg-slate-200/30 dark:bg-slate-950/10 -mx-6 -mb-6 p-6 rounded-b-2xl">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 block mb-1">
                        Selected Role Baseline
                    </span>
                    <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        {formData.role ? (
                            <span className="capitalize text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded border border-blue-200/40 dark:border-blue-900/30">
                                {formData.role} Target Clearance
                            </span>
                        ) : (
                            <span className="text-slate-400 italic font-normal">Pending validation criteria...</span>
                        )}
                    </div>
                </div>
            </div>

            {/* RIGHT WORKSPACE CONTEXT PANEL: The Functional Registration Form (7 Cols wide Equivalent) */}
            <div className="flex-1 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden flex flex-col justify-between">

                {/* Header Context Indicator bar */}
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/60 bg-slate-50/40 dark:bg-slate-800/10">
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                        Credential Parameters
                    </h2>
                </div>

                <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6 flex-1 flex flex-col justify-between">

                    <div className="space-y-6">
                        {/* ALERT NOTIFICATION HOOKS */}
                        {message && (
                            <div
                                className={`flex items-start gap-3 rounded-lg border p-4 text-sm font-medium transition-all ${message.type === "success"
                                    ? "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-400"
                                    : "bg-rose-50/60 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800/50 text-rose-800 dark:text-rose-400"
                                    }`}
                            >
                                {message.type === "success" ? (
                                    <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                    <AlertCircle size={18} className="shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                                )}
                                <div>{message.text}</div>
                            </div>
                        )}

                        <div className="space-y-5">
                            {/* FULL NAME */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
                                    Full Name
                                </label>
                                <div className="relative">
                                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                                    <input
                                        required
                                        disabled={isPending}
                                        value={formData.name}
                                        type="text"
                                        placeholder="Jane Doe"
                                        onChange={handleChange}
                                        name="name"
                                        className="h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 pl-10 pr-3.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-blue-500 focus:outline-hidden focus:ring-1 focus:ring-blue-500 transition-colors disabled:opacity-50"
                                    />
                                </div>
                            </div>

                            {/* EMAIL ADDRESS */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                                    <input
                                        required
                                        disabled={isPending}
                                        autoComplete="username"
                                        value={formData.email}
                                        type="email"
                                        placeholder="jane@organization.com"
                                        onChange={handleChange}
                                        name="email"
                                        className="h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 pl-10 pr-3.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-blue-500 focus:outline-hidden focus:ring-1 focus:ring-blue-500 transition-colors disabled:opacity-50"
                                    />
                                </div>
                            </div>

                            {/* VAULT PASSWORD */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
                                    Vault Password
                                </label>
                                <div className="relative">
                                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                                    <input
                                        required
                                        minLength={6}
                                        disabled={isPending}
                                        value={formData.password}
                                        type={showPassword ? "text" : "password"}
                                        autoComplete="current-password"
                                        placeholder="Minimum 6 characters"
                                        onChange={handleChange}
                                        name="password"
                                        className="h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 pl-10 pr-10 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-blue-500 focus:outline-hidden focus:ring-1 focus:ring-blue-500 transition-colors disabled:opacity-50"
                                    />
                                    <button
                                        type="button"
                                        disabled={isPending}
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer"
                                    >
                                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                                    </button>
                                </div>
                            </div>

                            {/* ACCESS CLEARANCE ROLE */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
                                    Access Clearance Level
                                </label>
                                <div className="relative">
                                    <Shield size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none" />
                                    <select
                                        required
                                        name="role"
                                        disabled={isPending}
                                        onChange={handleChange}
                                        value={formData.role}
                                        className="h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 pl-10 pr-10 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-hidden focus:ring-1 focus:ring-blue-500 transition-colors disabled:opacity-50 appearance-none cursor-pointer"
                                        style={{
                                            backgroundImage: 'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'24\' height=\'24\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%2394a3b8\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'><polyline points=\'6 9 12 15 18 9\'></polyline></svg>")',
                                            backgroundRepeat: 'no-repeat',
                                            backgroundPosition: 'right 12px center',
                                            backgroundSize: '14px'
                                        }}
                                    >
                                        <option value="" disabled>Select corporate tier scope...</option>
                                        <option value="employee">Standard Employee</option>
                                        <option value="admin">System Administrator</option>
                                        <option value="manager">Project Manager</option>
                                        <option value="hr">Human Resources</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* STRUCTURAL ACTIONS TERMINAL BUTTON HOOKS */}
                    <div className="flex flex-col sm:flex-row items-center sm:justify-end gap-3 pt-8 mt-8 border-t border-slate-100 dark:border-slate-800/60">
                        <button
                            type="button"
                            disabled={isPending}
                            onClick={handleReset}
                            className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/10 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-2xs transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                        >
                            <RotateCcw size={14} className="text-slate-400 dark:text-slate-500" />
                            Clear Setup
                        </button>

                        <button
                            type="submit"
                            disabled={isPending}
                            className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-5 text-sm font-semibold text-white shadow-sm transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                            {isPending ? (
                                <>
                                    <Loader2 size={14} className="animate-spin" />
                                    Provisioning Thread...
                                </>
                            ) : (
                                <>
                                    <Save size={14} />
                                    Execute Authorization
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateEmployee;
