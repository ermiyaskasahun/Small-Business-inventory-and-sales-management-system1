import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";

/**
 * Blocks unauthenticated access, and enforces role-based route
 * access using the ROUTE_ACCESS matrix. Cashier role is also given a
 * sensible fallback route when a page is off-limits.
 */
function ProtectedRoute({ routeKey }) {
    const { isAuthenticated, role, canAccessRoute } = useAuth();
    const location = useLocation();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    if (routeKey && !canAccessRoute(routeKey)) {
        // Role is not allowed on this page - send them somewhere useful.
        const fallback =
            role === "CASHIER" ? "/pos" : role === "INVENTORY_MANAGER" ? "/inventory" : "/dashboard";
        return <Navigate to={fallback} replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;
