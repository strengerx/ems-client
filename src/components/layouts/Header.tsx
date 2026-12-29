import { Bell, Menu, Search, X, LogOut } from "lucide-react";
import useAuthStore from "../../store/authStore";

interface HeaderProps {
    toggleSideBar: () => void;
    sidebarOpen: boolean;
}

const Header = ({ toggleSideBar, sidebarOpen }: HeaderProps) => {
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);

    return (
        <header
            className="
                sticky
                top-0
                z-50
                h-16
                border-b
                bg-white/80
                dark:bg-[#1E293B]/80
                backdrop-blur-md
                border-[#E5E7EB]
                dark:border-[#334155]
                transition-colors
                duration-200
            "
        >
            <div className="flex h-full items-center justify-between px-6">
                {/* LEFT: Sidebar Toggle & Branding */}
                <div className="flex items-center gap-4">
                    <button
                        onClick={toggleSideBar}
                        className="
                            lg:hidden
                            p-2
                            rounded-lg
                            border
                            bg-white
                            dark:bg-[#0F172A]
                            border-[#E5E7EB]
                            dark:border-[#334155]
                            text-slate-600
                            dark:text-slate-400
                            hover:bg-slate-50
                            dark:hover:bg-slate-800
                            transition-all
                            duration-150
                        "
                    >
                        {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>

                    <div className="flex items-center gap-3">
                        <div className="hidden sm:block">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                                Enterprise Suite
                            </p>
                            <h1 className="text-sm font-semibold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
                                ChaiBreak Detector
                            </h1>
                        </div>
                        <span className="inline-flex items-center rounded-md bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 text-xs font-medium text-[#2563EB] dark:text-[#3B82F6] border border-blue-100 dark:border-blue-900/30">
                            EMS Node
                        </span>
                    </div>
                </div>

                {/* CENTER: Enterprise Global Search */}
                <div className="hidden lg:block flex-1 max-w-md mx-10">
                    <div className="relative">
                        <Search
                            size={16}
                            className="
                                absolute
                                left-3
                                top-1/2
                                -translate-y-1/2
                                text-slate-400
                                dark:text-slate-500
                            "
                        />
                        <input
                            type="text"
                            placeholder="Search employees, device IDs, or active tasks..."
                            className="
                                h-9
                                w-full
                                rounded-lg
                                border
                                bg-slate-50
                                dark:bg-[#0F172A]
                                border-[#E5E7EB]
                                dark:border-[#334155]
                                pl-9
                                pr-4
                                text-xs
                                text-slate-900
                                dark:text-slate-100
                                placeholder-slate-400
                                outline-none
                                focus:border-blue-500
                                dark:focus:border-blue-500
                                focus:ring-1
                                focus:ring-blue-500
                                transition-all
                                duration-150
                            "
                        />
                    </div>
                </div>

                {/* RIGHT: Operational Badge, Notification Node, & Profile Matrix */}
                <div className="flex items-center gap-4">
                    {/* Real-time Status Badge */}
                    <div
                        className="
                            hidden
                            md:flex
                            items-center
                            gap-1.5
                            rounded-lg
                            border
                            bg-emerald-50/50
                            dark:bg-emerald-950/20
                            border-emerald-200/60
                            dark:border-emerald-900/30
                            px-2.5
                            py-1
                            text-xs
                            font-medium
                            text-emerald-700
                            dark:text-emerald-400
                        "
                    >
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Operational
                    </div>

                    {/* Notifications Control */}
                    <button
                        className="
                            relative
                            p-2
                            rounded-lg
                            border
                            bg-white
                            dark:bg-[#0F172A]
                            border-[#E5E7EB]
                            dark:border-[#334155]
                            text-slate-600
                            dark:text-slate-400
                            hover:bg-slate-50
                            dark:hover:bg-slate-800
                            transition-colors
                            duration-150
                        "
                    >
                        <Bell size={16} />
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full" />
                    </button>

                    {/* User Identity Details */}
                    <div className="hidden sm:block text-right">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 capitalize leading-none mb-1">
                            {user?.name || "System Admin"}
                        </p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500">
                            Root Account
                        </p>
                    </div>

                    {/* Avatar Menu / Logout Trigger Wrap */}
                    <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
                        <button
                            onClick={logout}
                            title="Sign out of console"
                            className="
                                group
                                relative
                                flex
                                h-9
                                w-9
                                cursor-pointer
                                items-center
                                justify-center
                                rounded-lg
                                border
                                bg-slate-50
                                dark:bg-slate-800
                                border-[#E5E7EB]
                                dark:border-[#334155]
                                text-xs
                                font-bold
                                text-slate-700
                                dark:text-slate-300
                                hover:bg-rose-50
                                dark:hover:bg-rose-950/30
                                hover:border-rose-200
                                dark:hover:border-rose-900/40
                                hover:text-rose-600
                                dark:hover:text-rose-400
                                transition-all
                                duration-150
                            "
                        >
                            {/* Initials fallback display */}
                            <span className="group-hover:hidden uppercase">
                                {user?.name?.charAt(0) || "A"}
                            </span>
                            {/* Micro-interaction icon change on hover */}
                            <LogOut size={14} className="hidden group-hover:block" />
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;