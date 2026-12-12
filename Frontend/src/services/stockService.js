import api from "./api";
import withFallback from "./fallback";
import mock from "./mockData";

const stockService = {
    // GET /api/v1/stock/movements - full movement history with operator info
    getMovements: async (params = {}) => {
        return withFallback(
            () => api.get("/stock/movements", { params }).then((r) => r.data),
            () => {
                let items = mock.list("movements").map(mock.enrichMovement);
                if (params.productId) {
                    items = items.filter((m) => m.productId === Number(params.productId));
                }
                if (params.type) {
                    items = items.filter((m) => m.movementType === params.type);
                }
                return items;
            }
        );
    },

    // GET /api/v1/stock/low - low stock alerts (reorder level)
    getLowStock: async () => {
        return withFallback(
            () => api.get("/stock/low").then((r) => r.data),
            () => mock.lowStock()
        );
    },

    // POST /api/v1/stock/in | /stock/out | /stock/adjust (StockRequest shape)
    movement: async ({ productId, movementType, quantity, unit, reason, performedBy }) => {
        return withFallback(
            () =>
                api
                    .post(
                        movementType === "STOCK_IN" ? "/stock/in" : "/stock/out",
                        { productId, quantity, type: movementType, unit, reason }
                    )
                    .then((r) => r.data),
            () =>
                mock.stockOperation({
                    productId,
                    movementType,
                    quantity,
                    unit,
                    reason,
                    performedBy
                })
        );
    },

    stockIn: (data) => stockService.movement({ ...data, movementType: "STOCK_IN" }),
    stockOut: (data) => stockService.movement({ ...data, movementType: "STOCK_OUT" }),
    adjust: (data) => stockService.movement({ ...data, movementType: "ADJUSTMENT" })
};

export default stockService;
