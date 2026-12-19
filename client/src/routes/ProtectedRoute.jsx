
import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/UseAuth";

const ProtectedRoute = ({ allowedRole }) => {

    const { user, isAuthenticated } = useAuth();

    // User login nahi hai
    if (!isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    // User ka role allowed nahi hai
    if (user.role !== allowedRole) {
        if (user.role === "admin") {
            return <Navigate to="/admin" replace />;
        }

        return <Navigate to="/employee" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
