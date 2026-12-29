import { api } from "../../services/operations";
import { authHeaders } from "../../utils/authHeader";
import { Menu, LogOut, Radio, PanelsTopLeft } from "lucide-react";
import useAuthStore from "../../store/authStore";
import { useDeviceSocket } from "../../hooks/useDeviceSocket";

export default function Header({
    toggleSideBar,
    sidebarOpen,
}: {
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
        <header className="h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center gap-3">
            <button className="lg:hidden" aria-label="Menu" aria-expanded={sidebarOpen} onClick={toggleSideBar}>
                <Menu size={20} />
            </button>
            <div className="rounded-lg bg-blue-600 text-white p-2">
                <PanelsTopLeft size={18} />
            </div>
            <strong className="tracking-tight">
                EMS <span className="hidden sm:inline">Operations</span>
            </strong>
            {user?.role === "employee" ? <span className="ml-auto muted">My shifts</span> : <div className="ml-auto flex items-center gap-2 text-xs">
                <Radio size={16} className={isConnected ? "text-emerald-500" : "text-amber-500"} />
                <span>{isConnected ? "Live" : "Polling"}</span><span className="hidden md:inline">{isConnected ? " (Socket.IO)" : " (REST, 30s)"}</span>
            </div>}
            <span className="muted hidden sm:block capitalize border-l pl-4">{user?.role}</span>
            <button className="control" onClick={signOut} aria-label="Sign out">
                <LogOut size={15} />
                <span className="hidden sm:inline">Sign out</span>
            </button>
        </header>
    );
}
