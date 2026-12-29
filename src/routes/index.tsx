import { createBrowserRouter } from "react-router-dom";
import Login from "../pages/auth/LoginPage";
import EmployeesPage from "../pages/employee/EmployeesPage";
import DashboardLayout from "../components/layouts/DashboardLayout";
import DashboardPage from "../pages/dashboard/DashboardPage";
import NotFound from "../pages/notfound/NotFound";
import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";
import DevicesPage from "../pages/device/DevicesPage";
import ActivitiesPage from "../pages/activity/ActivitiesPage";
import EnrollmentTokensPage from "../pages/enrollment/CreateTokenPage";
import CreateEmployee from "../pages/employee/CreateEmployee";

const router = createBrowserRouter([
    {
        element: <GuestRoute />,
        children: [
            {
                path: "/wait-a-minute-who-are-you",
                element: <Login />
            },
        ]
    },
    {
        element: <ProtectedRoute />,
        children: [
            {
                path: "/",
                element: <DashboardLayout />,
                children: [
                    {
                        index: true,
                        element: <DashboardPage />,
                    },
                    {
                        path: "employees",
                        children: [
                            {
                                index: true,
                                element: <EmployeesPage />,
                            },
                            {
                                path: "new",
                                element: <CreateEmployee />
                            }
                        ]
                    },
                    {
                        path: "devices",
                        element: <DevicesPage />,
                    },
                    {
                        path: "live",
                        element: <h1>live activity</h1>,
                    },
                    {
                        path: "activities",
                        element: <ActivitiesPage />,
                    },
                    {
                        path: "enrollment-tokens",
                        element: <EnrollmentTokensPage />,
                    },
                    {
                        path: "alerts",
                        element: <h1>alerts</h1>,
                    },
                    {
                        path: "reports",
                        element: <h1>reports</h1>,
                    },
                    {
                        path: "settings",
                        element: <h1>settings</h1>,
                    },
                ]
            },
        ]
    },
    {
        path: "*",
        element: <NotFound />
    }
]);

export default router;