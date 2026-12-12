import api from "./api";
import withFallback from "./fallback";
import mock from "./mockData";

const purchaseService = {
    // GET /api/v1/purchases - supplier stock-in receipts
    getAll: async () => {
        return withFallback(
            () => api.get("/purchases").then((r) => r.data),
            () =>
                mock.list("purchases").map((p) => {
                    const s = mock.find("suppliers", p.supplierId);
                    const u = mock.find("users", p.receivedBy);
                    return {
                        ...p,
                        supplierName: s ? s.name : "—",
                        receivedByName: u ? u.fullName : "—"
                    };
                })
        );
    },

    getById: async (id) => {
        return withFallback(
            () => api.get(`/purchases/${id}`).then((r) => r.data),
            () => mock.find("purchases", id)
        );
    },

    // POST /api/v1/purchases - records a supplier stock-in and increments stock
    create: async (purchase) => {
        return withFallback(
            () => api.post("/purchases", purchase).then((r) => r.data),
            () => mock.createPurchase(purchase)
        );
    }
};

export default purchaseService;
