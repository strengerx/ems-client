import type { Display } from "../../utils/dateTime";
import { Link } from "react-router-dom";
import WorkspaceSearch from "./Search";
import type { NavItem } from "../../types/navitems";
import { toggleTheme } from "../../utils/theme";
import { Bell, Sun, Moon } from "lucide-react";
import { api, useReport } from "../../services/operations";
import { authHeaders } from "../../utils/authHeader";
import { Menu, LogOut, Radio, PanelsTopLeft } from "lucide-react";
import useAuthStore from "../../store/authStore";
import { useDeviceSocket } from "../../hooks/useDeviceSocket";

function AlertBadge() {
    const summary = useReport<{open:number}>("alerts/summary");
    const count = summary.isError ? "?" : summary.data?.open;
    return <Link to="/alerts" className="control" aria-label="Open notification center" title="Unacknowledged incidents">
        <Bell size={16} />
        <span aria-live="polite" className={count ? "text-rose-600 dark:text-rose-300" : ""}>{count ?? "..."}</span>
    </Link>;
}

export default function Header({
    items, display,
    toggleSideBar,
    sidebarOpen,
}: {
    items: NavItem[];
    display?: Display;
    toggleSideBar: () => void;
    sidebarOpen: boolean;
}) {
    const { isConnected } = useDeviceSocket();
    const { user, logout, accessToken } = useAuthStore();
    async function signOut() {
        try {
            await api.post("auth/logout", {}, authHeaders());
        } catch {
            if (useAuthStore.getState().accessToken === accessToken)
                alert("Signed out locally. Server revocation could not be confirmed.");
        } finally {
            if (useAuthStore.getState().accessToken === accessToken) logout();
        }
    }
    return (
        <header className="h-16 px-2 sm:px-6 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center gap-1.5 sm:gap-3">
            <button className="lg:hidden" aria-label="Menu" aria-expanded={sidebarOpen} onClick={toggleSideBar}>
                <Menu size={20} />
            </button>
            {display?.logo ? <img src={display.logo} className="size-9 shrink-0 rounded-lg object-contain" alt="Organization logo"/> :
                <div className="rounded-lg bg-teal-800 text-white p-2"><PanelsTopLeft size={18}/></div>}
            <strong className="tracking-tight truncate min-w-0 max-w-60" title={display?.brand}>
                {display?.brand || "EMS"} <span className="hidden sm:inline">Operations</span>
            </strong>
            <WorkspaceSearch items={items}/>
            <button className="control ml-auto" aria-label="Toggle colour theme" onClick={toggleTheme}>
                <Sun size={16} className="hidden dark:block"/><Moon size={16} className="dark:hidden"/>
            </button>
            {user?.role === "employee" ? <span className="hidden md:block muted">My shifts</span> : <div className="flex items-center gap-2 text-xs">
                <Radio size={16} className={isConnected ? "text-emerald-500" : "text-amber-500"} />
                <span className="hidden sm:inline">Dashboard:</span><span>{isConnected ? "Live" : "Polling"}</span><span className="hidden md:inline">{isConnected ? " (Socket.IO)" : " (REST, 30s)"}</span>
            </div>}
            {(user?.role === "admin" || user?.role === "manager") && <AlertBadge />}
            <span className="muted hidden sm:block capitalize border-l pl-4">{user?.role}</span>
            <button className="control" onClick={signOut} aria-label="Sign out">
                <LogOut size={15} />
                <span className="hidden sm:inline">Sign out</span>
            </button>
        </header>
    );
}
