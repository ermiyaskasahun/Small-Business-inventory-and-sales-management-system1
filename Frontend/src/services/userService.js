import api from "./api";
import withFallback from "./fallback";
import mock from "./mockData";

const userService = {
    getAll: async () => {
        return withFallback(
            () => api.get("/users").then((r) => r.data),
            () =>
                mock.list("users").map((u) => {
                    const { password, ...safe } = u;
                    return safe;
                })
        );
    },

    getById: async (id) => {
        return withFallback(
            () => api.get(`/users/${id}`).then((r) => r.data),
            () => {
                const u = mock.find("users", id);
                if (!u) throw new Error("User not found");
                const { password, ...safe } = u;
                return safe;
            }
        );
    },

    // POST /api/v1/users (UserRequest shape: fullName, username, password, role)
    create: async (user) => {
        return withFallback(
            () => api.post("/users", user).then((r) => r.data),
            () => {
                const exists = mock
                    .list("users")
                    .some((u) => u.username === user.username);
                if (exists) throw new Error("Username already taken");
                const { password, ...rest } = user;
                return mock.insert("users", { ...rest, active: true });
            }
        );
    },

    update: async (id, user) => {
        return withFallback(
            () => api.put(`/users/${id}`, user).then((r) => r.data),
            () => {
                const { password, ...rest } = user;
                return mock.update("users", id, rest);
            }
        );
    },

    delete: async (id) => {
        return withFallback(
            () => api.delete(`/users/${id}`).then((r) => r.data),
            () => {
                if (Number(id) === 1) throw new Error("The owner account cannot be deleted");
                const target = mock.find("users", id);
                if (target && target.role === "OWNER")
                    throw new Error("Owner accounts cannot be deleted");
                mock.remove("users", id);
                return true;
            }
        );
    },

    updateRole: async (id, role) => {
        return withFallback(
            () => api.patch(`/users/${id}/role`, { role }).then((r) => r.data),
            () => mock.update("users", id, { role })
        );
    },

    toggleActive: async (id, active) => {
        return withFallback(
            () => api.patch(`/users/${id}/active`, { active }).then((r) => r.data),
            () => mock.update("users", id, { active })
        );
    }
};

export default userService;
