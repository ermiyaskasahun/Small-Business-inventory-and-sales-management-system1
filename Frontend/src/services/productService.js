import api from "./api";
import withFallback from "./fallback";
import mock from "./mockData";

const productService = {
    // GET /api/v1/products - enriched with categoryName + stockStatus
    getAll: async () => {
        return withFallback(
            () => api.get("/products").then((r) => r.data),
            () => mock.list("products").map(mock.enrichProduct)
        );
    },

    getById: async (id) => {
        return withFallback(
            () => api.get(`/products/${id}`).then((r) => r.data),
            () => {
                const p = mock.find("products", id);
                if (!p) throw new Error("Product not found");
                return mock.enrichProduct(p);
            }
        );
    },

    // POST /api/v1/products (ProductRequest shape)
    create: async (product) => {
        return withFallback(
            () => api.post("/products", product).then((r) => r.data),
            () => mock.enrichProduct(mock.insert("products", product))
        );
    },

    update: async (id, product) => {
        return withFallback(
            () => api.put(`/products/${id}`, product).then((r) => r.data),
            () => {
                const updated = mock.update("products", id, product);
                if (!updated) throw new Error("Product not found");
                return mock.enrichProduct(updated);
            }
        );
    },

    delete: async (id) => {
        return withFallback(
            () => api.delete(`/products/${id}`).then((r) => r.data),
            () => mock.remove("products", id)
        );
    },

    // GET /api/v1/products/search?keyword=
    search: async (keyword) => {
        return withFallback(
            () =>
                api
                    .get("/products/search", { params: { keyword } })
                    .then((r) => r.data),
            () => {
                const k = (keyword || "").toLowerCase();
                return mock
                    .list("products")
                    .filter(
                        (p) =>
                            !k ||
                            p.name.toLowerCase().includes(k) ||
                            p.sku.toLowerCase().includes(k) ||
                            (p.barcode || "").includes(k)
                    )
                    .map(mock.enrichProduct);
            }
        );
    },

    // Barcode quick lookup (used by POS barcode input)
    findByBarcode: async (code) => {
        return withFallback(
            () =>
                api
                    .get("/products/barcode/" + encodeURIComponent(code))
                    .then((r) => r.data),
            () => {
                const p = mock
                    .list("products")
                    .find((x) => x.barcode === code || x.sku === code);
                if (!p) throw new Error("No product matches that barcode/SKU");
                return mock.enrichProduct(p);
            }
        );
    },

    // POST /api/v1/products/generate-barcode
    generateBarcode: async () => {
        return withFallback(
            () => api.post("/products/generate-barcode").then((r) => r.data),
            () => ({ barcode: mock.generateBarcode() })
        );
    }
};

export default productService;
