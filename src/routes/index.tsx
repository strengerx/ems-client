import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from "react-router-dom";
import Login from "../pages/auth/LoginPage";
import GuestRoute from "./GuestRoute";
import ProtectedRoute from "./ProtectedRoute";
import useAuthStore from "../store/authStore";
import NotFound from "../pages/notfound/NotFound";

const Layout = lazy(() => import("../components/layouts/DashboardLayout"));
const Dashboard = lazy(() => import("../pages/dashboard/DashboardPage"));
const Devices = lazy(() => import("../pages/device/DevicesPage"));
const Monitoring = lazy(() => import("../pages/monitoring/MonitoringPage"));
const Attendance = lazy(() => import("../pages/attendance/AttendancePage"));
const Connectivity = lazy(() => import("../pages/attendance/Connectivity"));
const Alerts = lazy(() => import("../pages/Alerts"));
const Workforce = lazy(() => import("../pages/workforce/Workforce"));
const Productivity = lazy(() => import("../pages/reports/Productivity"));
const Executive = lazy(() => import("../pages/reports/Executive"));
const Profiles = lazy(() => import("../pages/reports/Profiles"));
const Reports = lazy(() => import("../pages/reports/ReportsPage"));
const History = lazy(() => import("../pages/activity/ActivitiesPage"));
const Access = lazy(() => import("../pages/security/Access"));
const Deployments = lazy(() => import("../pages/Deployments"));
const Settings = lazy(() => import("../pages/Settings"));
const Audit = lazy(() => import("../pages/security/AuditPage"));
const Enrollment = lazy(() => import("../pages/enrollment/CreateTokenPage"));
const Employees = lazy(() => import("../pages/employee/EmployeesPage"));
const Create = lazy(() => import("../pages/employee/CreateEmployee"));

function ReportAccess() {
    const role = useAuthStore(state => state.user?.role);
    return role === "admin" || role === "manager" ? <Reports /> : <Navigate to="/" replace />;
}

function AdminOnly() {
    return useAuthStore((s) => s.user?.role) === "admin" ? <Outlet /> : <Navigate to="/" replace />;
}

const router = createBrowserRouter([
    { element: <GuestRoute />, children: [{ path: "/wait-a-minute-who-are-you", element: <Login /> }] },
    {
        element: <ProtectedRoute />,
        children: [
            {
                path: "/",
                element: (
                    <Suspense fallback={<p className="p-6">Loading workspace…</p>}>
                        <Layout />
                    </Suspense>
                ),
                children: [
                    { path: "access", element: <Access /> },
                    { path: "monitoring", element: <Monitoring /> },
                    { path: "attendance", element: <Attendance /> },
                    { path: "connectivity/:id", element: <Connectivity /> },
                    { index: true, element: <Dashboard /> },
                    { path: "devices", element: <Devices /> },
                    { path: "live", element: <Navigate to="/devices?status=online" replace /> },
                    { path: "alerts", element: <Alerts /> },
                    { path: "workforce", element: <Workforce /> },
                    { path: "productivity", element: <Productivity /> },
                    { path: "executive", element: <Executive /> },
                    { path: "analytics", element: <Profiles /> },
                    { path: "reports", element: <ReportAccess /> },
                    { path: "activities", element: <History /> },
                    {
                        element: <AdminOnly />,
                        children: [
                            { path: "deployments", element: <Deployments /> },
                            { path: "settings", element: <Settings /> },
                            { path: "audit", element: <Audit /> },
                            { path: "employees", element: <Employees /> },
                            { path: "employees/new", element: <Create /> },
                            { path: "enrollment-tokens", element: <Enrollment /> },
                        ],
                    },
                ],
            },
        ],
    },
    { path: "*", element: <NotFound /> },
]);

export default function AppRoutes() {
    return <RouterProvider router={router} />;
}
