import api from "./api";
import withFallback from "./fallback";
import mock from "./mockData";

const reportService = {
    getDashboard: async () => {
        return withFallback(
            () => api.get("/reports/dashboard").then((r) => r.data),
            () => mock.dashboard()
        );
    },

    // GET /api/v1/reports/period?from=YYYY-MM-DD&to=YYYY-MM-DD
    // Used by Daily / Weekly / Monthly report tabs.
    getPeriodReport: async (from, to) => {
        return withFallback(
            () =>
                api
                    .get("/reports/period", { params: { from, to } })
                    .then((r) => r.data),
            () => mock.report({ from, to })
        );
    },

    getDailyReport: async (date) => {
        return reportService.getPeriodReport(date, date);
    },

    getWeeklyReport: async (startDate, endDate) => {
        return reportService.getPeriodReport(startDate, endDate);
    },

    getMonthlyReport: async (year, month) => {
        const start = new Date(year, month - 1, 1);
        const end = new Date(year, month, 0);
        const fmt = (d) => d.toISOString().slice(0, 10);
        return reportService.getPeriodReport(fmt(start), fmt(end));
    },

    getProfitReport: async (startDate, endDate) => {
        return reportService.getPeriodReport(startDate, endDate);
    }
};

export default reportService;
