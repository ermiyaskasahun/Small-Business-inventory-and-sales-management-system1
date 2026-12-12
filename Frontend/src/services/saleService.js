import api from "./api";
import withFallback from "./fallback";
import mock from "./mockData";

const saleService = {
    // GET /api/v1/sales
    getAll: async (params = {}) => {
        return withFallback(
            () => api.get("/sales", { params }).then((r) => r.data),
            () => {
                let sales = mock.list("sales");
                if (params.from) {
                    sales = sales.filter((s) => s.saleDate >= params.from);
                }
                if (params.to) {
                    sales = sales.filter(
                        (s) => s.saleDate <= params.to + "T23:59:59"
                    );
                }
                if (params.receiptNumber) {
                    sales = sales.filter((s) =>
                        s.receiptNumber
                            .toLowerCase()
                            .includes(params.receiptNumber.toLowerCase())
                    );
                }
                return sales;
            }
        );
    },

    getById: async (id) => {
        return withFallback(
            () => api.get(`/sales/${id}`).then((r) => r.data),
            () => {
                const s = mock.find("sales", id);
                if (!s) throw new Error("Sale not found");
                return s;
            }
        );
    },

    findByReceipt: async (receiptNumber) => {
        return withFallback(
            () =>
                api
                    .get("/sales/receipt/" + encodeURIComponent(receiptNumber))
                    .then((r) => r.data),
            () => {
                const s = mock
                    .list("sales")
                    .find(
                        (x) =>
                            x.receiptNumber.toLowerCase() ===
                            receiptNumber.trim().toLowerCase()
                    );
                if (!s) throw new Error("No sale found for that receipt number");
                return s;
            }
        );
    },

    // POST /api/v1/sales (SaleRequest shape:
    // { customerId, discount, paymentMethod, items: [{ productId, quantity }] })
    create: async (sale) => {
        return withFallback(
            () => api.post("/sales", sale).then((r) => r.data),
            () => mock.createSale(sale)
        );
    },

    getSalesHistory: async (startDate, endDate) => {
        return saleService.getAll({ from: startDate, to: endDate });
    },

    getReceipt: async (id) => saleService.getById(id)
};

export default saleService;
