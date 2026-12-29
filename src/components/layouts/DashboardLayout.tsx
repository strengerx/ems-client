import { useEffect, useState, Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { ChartColumn, ShieldCheck, LayoutDashboard, Users, Laptop, KeyRound, History } from "lucide-react";

import Sidebar from "./Sidebar";
import Header from "./Header";
import { connectSocket, disconnectSocket } from "../../services/socket.service";
import useAuthStore from "../../store/authStore";
import { useHeartbeatSync } from "../../hooks/useHeartbeatSync";

const DashboardLayout = () => {

    const accessToken = useAuthStore((state) => state.accessToken)

    useEffect(() => {
        if (!accessToken) return;
        connectSocket(`Bearer ${accessToken}`);
        return () => {
            disconnectSocket();
        };
    }, [accessToken]);

    useHeartbeatSync();
    const role = useAuthStore(state => state.user?.role);
    const admin = role === "admin";

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();

    const toggleSidebar = () => {
        setSidebarOpen((prev) => !prev);
    };

    const closeSidebar = () => {
        setSidebarOpen(false);
    };

    const navItems = [
        {
            name: "Dashboard",
            path: "/",
            icon: LayoutDashboard,
        },
        {
            name: "Employees",
            path: "/employees",
            icon: Users,
        },
        {
            name: "Devices",
            path: "/devices",
            icon: Laptop,
        },
        {
            name: "Activity Logs",
            path: "/activities",
            icon: History,
        },
        {
            name: "Enrollment",
            path: "/enrollment-tokens",
            icon: KeyRound,
        },
        { name: "Reports", path: "/reports", icon: ChartColumn },
        { name: "Security history", path: "/audit", icon: ShieldCheck },
    ].filter(item => admin || (!["/audit", "/employees", "/enrollment-tokens"].includes(item.path) && (item.path !== "/reports" || role === "manager")));

    return (
        <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A] transition-colors duration-200">
            {/* HEADER */}
            <Header
                sidebarOpen={sidebarOpen}
                toggleSideBar={toggleSidebar}
            />

            {/* BODY CONTAINER */}
            <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
                {/* MOBILE OVERLAY */}
                {sidebarOpen && (
                    <div
                        onClick={closeSidebar}
                        className="
                            fixed
                            inset-0
                            z-30
                            bg-slate-900/40
                            backdrop-blur-xs
                            lg:hidden
                            transition-opacity
                            duration-200
                        "
                    />
                )}

                {/* SIDEBAR */}
                <Sidebar
                    navItems={navItems}
                    sidebarOpen={sidebarOpen}
                    closeSideBar={closeSidebar}
                    location={location}
                />

                {/* PAGE CONTENT CONTAINER */}
                <main
                    className="
                        min-w-0 flex-1
                        overflow-y-auto
                        bg-[#F8FAFC]
                        dark:bg-[#0F172A]
                        p-6
                        lg:p-8
                        transition-colors
                        duration-200
                    "
                >
                    <div className="mx-auto max-w-7xl animate-fade-in">
                        <Suspense fallback={<p>Loading…</p>}><Outlet /></Suspense>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;