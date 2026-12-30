import { useEffect, useState, Suspense } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../services/operations";
import { authHeaders } from "../../utils/authHeader";
import { configureDisplay, type Display } from "../../utils/dateTime";
import { Settings, ChartPie, Network, Target, Bell, ChartNoAxesCombined, Shield, CalendarDays, ChartColumn, ShieldCheck, LayoutDashboard, Users, Laptop, KeyRound, History } from "lucide-react";

import { Skeleton } from "../Operations";
import { Toaster } from "react-hot-toast";
import Confirmation from "../Confirmation";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { connectSocket, disconnectSocket } from "../../services/socket.service";
import useAuthStore from "../../store/authStore";
import { useHeartbeatSync } from "../../hooks/useHeartbeatSync";

const DashboardLayout = () => {

    const accessToken = useAuthStore((state) => state.accessToken)

    const role = useAuthStore(state => state.user?.role);
    const employee = useAuthStore(state => state.user?.role === "employee");
    useEffect(() => {
        if (!accessToken || role !== "admin") return;
        connectSocket(`Bearer ${accessToken}`);
        return () => {
            disconnectSocket();
        };
    }, [accessToken, role]);

    useHeartbeatSync();

    const admin = role === "admin";
    const display = useQuery({
        queryKey: ["operations", "settings/display"], retry: 1, refetchInterval: 60000,
        queryFn: async ({ signal }) => {
            const response = await api.get<{data:Display}>("settings/display", { ...authHeaders(), signal });
            signal.throwIfAborted();
            configureDisplay(response.data.data);
            return response.data.data;
        },
    });
    useEffect(() => () => configureDisplay(), []);

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();

    const toggleSidebar = () => {
        setSidebarOpen((prev) => !prev);
    };

    const closeSidebar = () => {
        setSidebarOpen(false);
    };

    useEffect(() => {
        const main = document.getElementById("workspace");
        main?.scrollTo(0,0);
        main?.focus({preventScroll:true});
    }, [location.pathname]);

    if (employee && !["/access","/attendance","/monitoring","/productivity","/workforce"].includes(location.pathname)) return <Navigate to="/attendance" replace />;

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
        { name: "Activity privacy", path: "/monitoring", icon: Shield },
        { name: employee ? "My workplace" : "Workforce", path: "/workforce", icon: Network },
        { name: "Attendance", path: "/attendance", icon: CalendarDays },
        { name: "Notifications", path: "/alerts", icon: Bell },
        { name: employee ? "My insights" : "Productivity", path: "/productivity", icon: Target },
        { name: "Executive", path: "/executive", icon: ChartPie },
        { name: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
        { name: "Reports", path: "/reports", icon: ChartColumn },
        { name: "Deployments", path: "/deployments", icon: Laptop },
        { name: "Settings", path: "/settings", icon: Settings },
        { name: "Account security", path: "/access", icon: ShieldCheck },
        { name: "Security history", path: "/audit", icon: ShieldCheck },
    ].filter(item => employee ? ["/access","/monitoring","/attendance","/productivity","/workforce"].includes(item.path) : admin || (!["/deployments", "/settings", "/audit", "/employees", "/enrollment-tokens"].includes(item.path) && (item.path !== "/reports" || role === "manager")));

    return (
        <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A] transition-colors duration-200">
            <a href="#workspace" className="sr-only focus:not-sr-only focus:absolute z-50 primary">Skip to content</a>
            <Confirmation key={location.pathname}/>
            <Toaster position="bottom-right" toastOptions={{className:"notice"}}/>
            <Header items={navItems}
                display={display.data}
                sidebarOpen={sidebarOpen}
                toggleSideBar={toggleSidebar}
            />

            {/* BODY CONTAINER */}
            <div className="flex h-[calc(100dvh-4rem)] overflow-hidden">
                <Sidebar
                    navItems={navItems}
                    sidebarOpen={sidebarOpen}
                    closeSideBar={closeSidebar}
                    location={location}
                />

                {/* PAGE CONTENT CONTAINER */}
                <main id="workspace" tabIndex={-1}
                    className="
                        min-w-0 flex-1
                        overflow-y-auto
                        bg-[#F8FAFC]
                        dark:bg-[#0F172A]
                        p-4 sm:p-6
                        lg:p-8
                        transition-colors
                        duration-200
                    "
                >
                    <div className="mx-auto max-w-7xl animate-fade-in">
                        <Suspense fallback={<Skeleton/>}>{display.isPending ? <Skeleton/> : <Outlet key={[display.data?.zone,display.data?.clock,display.data?.dateStyle].join(":")} />}</Suspense>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;