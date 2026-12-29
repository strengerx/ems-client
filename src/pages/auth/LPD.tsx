import { useState, type SubmitEvent } from "react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";

const LoginPage = () => {
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = (e: SubmitEvent) => {
        e.preventDefault();
    };

    return (
        <div className="min-h-svh bg-[#F6F6F4] text-black">
            <div className="mx-auto flex min-h-svh max-w-7xl">

                {/* LEFT SIDE */}
                <div className="hidden lg:flex lg:w-1/2 flex-col justify-between border-r-2 border-black p-16">
                    <div>
                        <div className="inline-flex items-center gap-2 border-2 border-black bg-lime-300 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                            <span className="h-2 w-2 border border-black bg-black" />
                            Live System
                        </div>

                        <h1 className="mt-10 text-7xl font-black tracking-tighter">
                            EMS
                        </h1>

                        <div className="mt-6 space-y-1 text-2xl font-semibold">
                            <p>Monitor.</p>
                            <p>Analyze.</p>
                            <p>Protect.</p>
                        </div>

                        <p className="mt-8 max-w-md text-base leading-relaxed text-neutral-600">
                            Enterprise workforce monitoring platform for tracking
                            employee activity, device health, application usage,
                            and compliance events in real time.
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="h-3 w-3 border border-black bg-lime-300" />
                            <span className="font-medium">
                                Live Monitoring
                            </span>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="h-3 w-3 border border-black bg-lime-300" />
                            <span className="font-medium">
                                Device Tracking
                            </span>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="h-3 w-3 border border-black bg-lime-300" />
                            <span className="font-medium">
                                Security Events
                            </span>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="h-3 w-3 border border-black bg-lime-300" />
                            <span className="font-medium">
                                Activity Insights
                            </span>
                        </div>
                    </div>
                </div>

                {/* RIGHT SIDE */}
                <div className="flex flex-1 items-center justify-center p-6 md:p-10">
                    <div className="relative w-full max-w-md">

                        {/* Badge */}
                        <div className="absolute -top-3 right-6 border-2 border-black bg-black px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                            EMS v1.0
                        </div>

                        {/* Card */}
                        <div className="border-2 border-black bg-white p-8 shadow-[10px_10px_0px_#000]">

                            <div className="mb-8">
                                <div className="mb-3 flex items-center gap-2">
                                    <ShieldCheck className="h-5 w-5" />
                                    <span className="text-xs font-bold uppercase tracking-widest">
                                        Secure Access
                                    </span>
                                </div>

                                <h2 className="text-3xl font-black tracking-tight">
                                    Welcome Back
                                </h2>

                                <p className="mt-2 text-sm text-neutral-600">
                                    Sign in to access your EMS dashboard.
                                </p>
                            </div>

                            <form
                                onSubmit={handleSubmit}
                                className="space-y-5"
                            >
                                {/* Email */}
                                <div>
                                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider">
                                        Email Address
                                    </label>

                                    <input
                                        type="email"
                                        required
                                        placeholder="admin@company.com"
                                        className="
                                            h-12
                                            w-full
                                            border-2
                                            border-black
                                            bg-white
                                            px-4
                                            shadow-[4px_4px_0px_#000]
                                            outline-none
                                            transition-all
                                            placeholder:text-neutral-400
                                            focus:translate-x-0.5
                                            focus:translate-y-0.5
                                            focus:shadow-none
                                        "
                                    />
                                </div>

                                {/* Password */}
                                <div>
                                    <div className="mb-2 flex items-center justify-between">
                                        <label className="text-xs font-bold uppercase tracking-wider">
                                            Password
                                        </label>

                                        <button
                                            type="button"
                                            className="text-xs font-medium text-neutral-500 hover:text-black"
                                        >
                                            Forgot password?
                                        </button>
                                    </div>

                                    <div className="relative">
                                        <input
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            required
                                            placeholder="••••••••••••"
                                            className="
                                                h-12
                                                w-full
                                                border-2
                                                border-black
                                                bg-white
                                                px-4
                                                pr-12
                                                shadow-[4px_4px_0px_#000]
                                                outline-none
                                                transition-all
                                                focus:translate-x-0.5
                                                focus:translate-y-0.5
                                                focus:shadow-none
                                            "
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword((prev) => !prev)
                                            }
                                            className="absolute right-3 top-1/2 -translate-y-1/2"
                                        >
                                            {showPassword ? (
                                                <EyeOff size={18} />
                                            ) : (
                                                <Eye size={18} />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* Remember */}
                                <label className="flex cursor-pointer items-center gap-3 text-sm">
                                    <input
                                        type="checkbox"
                                        className="
                                            h-4
                                            w-4
                                            appearance-none
                                            border-2
                                            border-black
                                            checked:bg-lime-300
                                        "
                                    />
                                    Remember this device
                                </label>

                                {/* Button */}
                                <button
                                    type="submit"
                                    className="
                                        h-12
                                        w-full
                                        border-2
                                        border-black
                                        bg-lime-300
                                        font-black
                                        uppercase
                                        tracking-widest
                                        shadow-[6px_6px_0px_#000]
                                        transition-all
                                        hover:translate-x-0.5
                                        hover:translate-y-0.5
                                        hover:shadow-none
                                    "
                                >
                                    Sign In →
                                </button>
                            </form>

                            <div className="mt-6 border-t-2 border-black pt-4">
                                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-neutral-600">
                                    <span className="h-2 w-2 border border-black bg-lime-300" />
                                    System Online
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default LoginPage;