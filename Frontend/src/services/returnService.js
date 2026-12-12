import api from "./api";
import withFallback from "./fallback";
import mock from "./mockData";

const returnService = {
    // GET /api/v1/returns - all processed sales returns
    getAll: async () => {
        return withFallback(
            () => api.get("/returns").then((r) => r.data),
            () =>
                mock.list("returns").map((r) => {
                    const u = mock.find("users", r.processedBy);
                    return {
                        ...r,
                        processedByName: u ? u.fullName : "—"
                    };
                })
        );
    },

    getById: async (id) => {
        return withFallback(
            () => api.get(`/returns/${id}`).then((r) => r.data),
            () => mock.find("returns", id)
        );
    },

    // POST /api/v1/returns (ReturnRequest items shape)
    create: async (returnData) => {
        return withFallback(
            () => api.post("/returns", returnData).then((r) => r.data),
            () => mock.createReturn(returnData)
        );
    },

    delete: async (id) => {
        return withFallback(
            () => api.delete(`/returns/${id}`).then((r) => r.data),
            () => mock.remove("returns", id)
        );
    }
};

export default returnService;
