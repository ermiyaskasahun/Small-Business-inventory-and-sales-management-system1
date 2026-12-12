import api from "./api";
import withFallback from "./fallback";
import mock from "./mockData";

const customerService = {
    getAll: async () => {
        return withFallback(
            () => api.get("/customers").then((r) => r.data),
            () =>
                mock.list("customers").map((c) => {
                    const sales = mock
                        .list("sales")
                        .filter((s) => s.customerId === c.id);
                    return {
                        ...c,
                        purchaseCount: sales.length,
                        totalSpent: +sales
                            .reduce((t, s) => t + s.finalAmount, 0)
                            .toFixed(2),
                        creditBalance: +sales
                            .filter((s) => s.paymentMethod === "CREDIT")
                            .reduce((t, s) => t + s.finalAmount, 0)
                            .toFixed(2)
                    };
                })
        );
    },

    getById: async (id) => {
        return withFallback(
            () => api.get(`/customers/${id}`).then((r) => r.data),
            () => {
                const c = mock.find("customers", id);
                if (!c) throw new Error("Customer not found");
                return c;
            }
        );
    },

    create: async (customer) => {
        return withFallback(
            () => api.post("/customers", customer).then((r) => r.data),
            () => mock.insert("customers", customer)
        );
    },

    update: async (id, customer) => {
        return withFallback(
            () => api.put(`/customers/${id}`, customer).then((r) => r.data),
            () => mock.update("customers", id, customer)
        );
    },

    delete: async (id) => {
        return withFallback(
            () => api.delete(`/customers/${id}`).then((r) => r.data),
            () => {
                if (Number(id) === 1) throw new Error("Walk-in customer cannot be deleted");
                mock.remove("customers", id);
                return true;
            }
        );
    }
};

export default customerService;
