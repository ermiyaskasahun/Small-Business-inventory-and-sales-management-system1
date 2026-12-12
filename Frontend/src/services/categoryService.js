import api from "./api";
import withFallback from "./fallback";
import mock from "./mockData";

const categoryService = {
    getAll: async () => {
        return withFallback(
            () => api.get("/categories").then((r) => r.data),
            () => mock.list("categories")
        );
    },

    getById: async (id) => {
        return withFallback(
            () => api.get(`/categories/${id}`).then((r) => r.data),
            () => {
                const c = mock.find("categories", id);
                if (!c) throw new Error("Category not found");
                return c;
            }
        );
    },

    create: async (category) => {
        return withFallback(
            () => api.post("/categories", category).then((r) => r.data),
            () => mock.insert("categories", { active: true, ...category })
        );
    },

    update: async (id, category) => {
        return withFallback(
            () => api.put(`/categories/${id}`, category).then((r) => r.data),
            () => mock.update("categories", id, category)
        );
    },

    delete: async (id) => {
        return withFallback(
            () => api.delete(`/categories/${id}`).then((r) => r.data),
            () => {
                const inUse = mock
                    .list("products")
                    .some((p) => p.categoryId === Number(id));
                if (inUse) throw new Error("Category is in use by products");
                mock.remove("categories", id);
                return true;
            }
        );
    }
};

export default categoryService;
