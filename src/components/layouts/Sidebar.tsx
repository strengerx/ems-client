import { Link } from "react-router-dom";
import type { SidebarProps } from "../../types/sidebar";
import useAuthStore from "../../store/authStore";

const Sidebar = ({ sidebarOpen, navItems, location, closeSideBar }: SidebarProps) => {
    const user = useAuthStore((state) => state.user);

    return (
        <aside
            className={`
                fixed 
                top-16 
                left-0 
                z-40 
                h-[calc(100svh-4rem)] 
                w-64 
                border-r 
                bg-white 
                dark:bg-[#1E293B] 
                border-[#E5E7EB] 
                dark:border-[#334155] 
                flex 
                flex-col 
                transition-transform 
                duration-200 
                lg:relative 
                lg:top-0 
                lg:h-[calc(100vh-4rem)]
                lg:translate-x-0
                ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
            `}
        >
            {/* OPTIONAL LOGO / HEADER ZONE (Uncomment if needed, styled clean) */}
            {/* 
            <div className="p-4 border-b border-[#E5E7EB] dark:border-[#334155]">
                <span className="text-xs font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                    Workspace Management
                </span>
            </div> 
            */}

            {/* NAVIGATION AREA */}
            <div className="flex-1 overflow-y-auto p-3">
                <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                    Navigation
                </p>

                <nav className="space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive =
                            item.path === "/"
                                ? location.pathname === "/"
                                : location.pathname.startsWith(item.path);
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={closeSideBar}
                                className={`
                                    flex 
                                    items-center 
                                    gap-3 
                                    px-3 
                                    py-2.5 
                                    rounded-lg 
                                    text-sm 
                                    font-medium 
                                    transition-all 
                                    duration-150
                                    ${isActive
                                        ? "bg-blue-50 dark:bg-blue-950/40 text-[#2563EB] dark:text-[#3B82F6]"
                                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white"
                                    }
                                `}
                            >
                                <Icon
                                    size={18}
                                    className={`shrink-0 ${isActive ? "text-[#2563EB] dark:text-[#3B82F6]" : "text-slate-400 dark:text-slate-500"}`}
                                />
                                <span className="truncate">{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* USER IDENTITY CARD MODULE */}
            <div className="p-3 border-t border-[#E5E7EB] dark:border-[#334155] bg-slate-50/50 dark:bg-slate-800/20">
                <div className="flex items-center gap-3 px-2 py-1.5 rounded-lg">
                    {/* User Profile Fallback Circle */}
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950 text-xs font-bold text-[#2563EB] dark:text-[#3B82F6]">
                        {user?.name?.charAt(0).toUpperCase() || "A"}
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate capitalize leading-tight">
                            {user?.name || "System Admin"}
                        </p>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                            {user?.email || "admin@enterprise.io"}
                        </p>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;