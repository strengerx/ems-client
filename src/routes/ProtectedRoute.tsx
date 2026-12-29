import { Outlet, Navigate } from "react-router-dom"
import useAuthStore from "../store/authStore"

const ProtectedRoute = () => {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    return isAuthenticated ? <Outlet /> : <Navigate to="/wait-a-minute-who-are-you" replace />
}

export default ProtectedRoute