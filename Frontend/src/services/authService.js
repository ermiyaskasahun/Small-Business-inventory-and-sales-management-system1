import api from "./api";
import withFallback from "./fallback";
import mock from "./mockData";

const authService = {
    /**
     * Logs in against the backend. Falls back to mock users
     * (owner/owner123, cashier/cashier123, inventory/inv1234)
     * while the backend auth endpoint is not implemented.
     */
    login: async (username, password) => {
        return withFallback(
            async () => {
                const res = await api.post("/auth/login", { username, password });
                return res.data;
            },
            () => mock.login(username, password)
        );
    },

    logout: () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
    }
};

export default authService;
