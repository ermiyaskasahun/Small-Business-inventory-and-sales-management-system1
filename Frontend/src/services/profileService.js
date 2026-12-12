import api from "./api";
import withFallback from "./fallback";
import mock from "./mockData";

const profileService = {
    getProfile: async () => {
        return withFallback(
            () => api.get("/profile").then((r) => r.data),
            () => mock.getProfile()
        );
    },

    submitCredentialChange: async (payload) => {
        return withFallback(
            () => api.post("/profile/credential-change", payload).then((r) => r.data),
            () => mock.submitCredentialChange(payload)
        );
    },

    getCredentialRequests: async (status) => {
        return withFallback(
            () =>
                api
                    .get("/credential-requests", { params: status ? { status } : {} })
                    .then((r) => r.data),
            () => mock.getCredentialRequests(status)
        );
    },

    approveRequest: async (id, reviewNote = "") => {
        return withFallback(
            () => api.post(`/credential-requests/${id}/approve`, { reviewNote }).then((r) => r.data),
            () => mock.reviewCredentialRequest(id, "APPROVED", reviewNote)
        );
    },

    rejectRequest: async (id, reviewNote = "") => {
        return withFallback(
            () => api.post(`/credential-requests/${id}/reject`, { reviewNote }).then((r) => r.data),
            () => mock.reviewCredentialRequest(id, "REJECTED", reviewNote)
        );
    }
};

export default profileService;
