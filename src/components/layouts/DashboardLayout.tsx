import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    Activity,
    ShieldAlert,
    Settings,
    Laptop,
    BarChart3,
    KeyRound,
    History
} from "lucide-react";

import Sidebar from "./Sidebar";
import Header from "./Header";
import { connectSocket, disconnectSocket } from "../../services/socket.service";
import useAuthStore from "../../store/authStore";
import { useHeartbeatSync } from "../../hooks/useHeartbeatSync";
import { useDeviceOfflineWatch } from "../../hooks/useDeviceOfflineWatch";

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
    useDeviceOfflineWatch();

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
            name: "Live Monitor",
            path: "/live",
            icon: Activity,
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
        {
            name: "Alerts",
            path: "/alerts",
            icon: ShieldAlert,
        },
        {
            name: "Reports",
            path: "/reports",
            icon: BarChart3,
        },
        {
            name: "Settings",
            path: "/settings",
            icon: Settings,
        },
    ];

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
                        flex-1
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
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;