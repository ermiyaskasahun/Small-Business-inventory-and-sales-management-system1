/**
 * Runs a live API call and falls back to the local mock store only when
 * the backend is genuinely unreachable (network error / connection refused).
 *
 * Rules:
 *  - If the API returns a plain string  → stub endpoint, fall back to mock.
 *  - If the API returns a 4xx response  → real error, re-throw it (do NOT mask
 *    with mock data — a 401 wrong password must surface to the user).
 *  - If the API throws a network error (no response) → fall back to mock.
 *
 * Once a backend endpoint is implemented and returns real JSON,
 * withFallback automatically uses it with zero frontend changes.
 */
import mock from "./mockData";

export async function withFallback(apiCall, mockFn) {
    try {
        const result = await apiCall();

        // Stub controllers return a plain string — treat as not implemented
        if (typeof result === "string") {
            console.warn("[fallback] Stub endpoint detected, using mock data");
            throw new Error("stub");
        }

        return { data: result, live: true };

    } catch (err) {
        const response = err?.response;

        // 4xx = real backend error (wrong password, not found, etc.)
        // Surface it directly — never silently swap in mock data for real errors.
        if (response && response.status >= 400 && response.status < 500) {
            const msg =
                (response.data && (response.data.message || response.data.error)) ||
                err.message;
            throw new Error(msg);
        }

        // 5xx or network-level error (backend down / stub string) → mock fallback
        if (err.message !== "stub") {
            console.warn("[fallback] Backend unreachable, using local demo data:", err.message);
        }

        const data = await mockFn();
        await mock.delay(120);
        return { data, live: false };
    }
}

export default withFallback;
