import api from "./api";
import withFallback from "./fallback";
import mock from "./mockData";

const supplierService = {
    getAll: async () => {
        return withFallback(
            () => api.get("/suppliers").then((r) => r.data),
            () =>
                mock.list("suppliers").map((s) => {
                    const purchaseCount = mock
                        .list("purchases")
                        .filter((p) => p.supplierId === s.id).length;
                    const lastPurchase = mock
                        .list("purchases")
                        .find((p) => p.supplierId === s.id);
                    return {
                        ...s,
                        purchaseCount,
                        lastPurchaseDate: lastPurchase ? lastPurchase.purchaseDate : null
                    };
                })
        );
    },

    getById: async (id) => {
        return withFallback(
            () => api.get(`/suppliers/${id}`).then((r) => r.data),
            () => {
                const s = mock.find("suppliers", id);
                if (!s) throw new Error("Supplier not found");
                return s;
            }
        );
    },

    create: async (supplier) => {
        return withFallback(
            () => api.post("/suppliers", supplier).then((r) => r.data),
            () => mock.insert("suppliers", supplier)
        );
    },

    update: async (id, supplier) => {
        return withFallback(
            () => api.put(`/suppliers/${id}`, supplier).then((r) => r.data),
            () => mock.update("suppliers", id, supplier)
        );
    },

    delete: async (id) => {
        return withFallback(
            () => api.delete(`/suppliers/${id}`).then((r) => r.data),
            () => {
                const inUse = mock
                    .list("purchases")
                    .some((p) => p.supplierId === Number(id));
                if (inUse) throw new Error("Supplier has purchase history");
                mock.remove("suppliers", id);
                return true;
            }
        );
    }
};

export default supplierService;
