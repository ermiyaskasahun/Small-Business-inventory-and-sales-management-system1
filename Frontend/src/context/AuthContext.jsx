import React, {
    createContext,
    useContext,
    useState,
    useCallback
} from "react";
import authService from "../services/authService";
import { can, canAccessRoute } from "../utils/permissions";

export const AuthContext = createContext(null);

function loadStoredAuth() {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    if (!token || !savedUser) {
        if (token || savedUser) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
        }
        return { token: null, user: null };
    }
    try {
        const user = JSON.parse(savedUser);
        if (!user || !user.role) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            return { token: null, user: null };
        }
        return { token, user };
    } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        return { token: null, user: null };
    }
}

export function AuthProvider({ children }) {
    const [initialAuth] = useState(() => loadStoredAuth());
    const [user, setUser] = useState(initialAuth.user);
    const [token, setToken] = useState(initialAuth.token);
    const [loading, setLoading] = useState(false);

    const login = useCallback(async (username, password) => {
        setLoading(true);
        try {
            const { data } = await authService.login(username, password);
            const userData = data.user || data;
            if (!userData || !userData.role) {
                throw new Error("Login response did not include a user with a role");
            }
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(userData));
            setToken(data.token);
            setUser(userData);
            return userData;
        } finally {
            setLoading(false);
        }
    }, []);

    const logout = useCallback(() => {
        authService.logout();
        setToken(null);
        setUser(null);
    }, []);

    const updateSession = useCallback((nextUser, nextToken) => {
        if (nextToken) {
            localStorage.setItem("token", nextToken);
            setToken(nextToken);
        }
        if (nextUser) {
            localStorage.setItem("user", JSON.stringify(nextUser));
            setUser(nextUser);
        }
    }, []);

    // Role helpers --------------------------------------------------------
    const role = user?.role || null;

    const value = {
        user,
        token,
        login,
        logout,
        updateSession,
        loading,
        isAuthenticated: !!token,
        role,
        isAdmin: role === "OWNER",
        isCashier: role === "CASHIER",
        isInventory: role === "INVENTORY_MANAGER",
        can: (action) => can(role, action),
        canAccessRoute: (routeKey) => canAccessRoute(role, routeKey),
        fullName: user?.fullName || user?.username || "User"
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook to access authentication
export function useAuthContext() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuthContext must be used inside an AuthProvider");
    return ctx;
}

export default AuthContext;
