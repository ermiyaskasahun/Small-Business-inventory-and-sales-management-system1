import React, { useEffect, useMemo, useState } from "react";
import useApiData from "../hooks/useApiData";
import reportService from "../services/reportService";
import Skeleton from "../components/Skeleton";
import TrendChart from "../components/TrendChart";
import DataTable from "../components/DataTable";
import { money, dateTime } from "../utils/format";
import { todayStr, daysFromNowStr } from "../utils/format";

const TABS = [
    { key: "daily", label: "Daily", days: 1 },
    { key: "weekly", label: "Weekly", days: 7 },
    { key: "monthly", label: "Monthly", days: 30 }
];

function Reports() {
    const [tab, setTab] = useState("daily");
    const [from, setFrom] = useState(todayStr());
    const [to, setTo] = useState(todayStr());

    const preset = (days) => {
        setFrom(daysFromNowStr(-days + 1));
        setTo(todayStr());
    };

    useEffect(() => {
        if (tab === "daily") preset(1);
        else if (tab === "weekly") preset(7);
        else preset(30);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tab]);

    const { data, loading, refresh } = useApiData(
        () => reportService.getPeriodReport(from, to),
        [from, to]
    );

    const r = data?.data;
    const chartData = useMemo(
        () =>
            (r?.byDay || []).map((d) => ({
                date: d.date,
                label: new Date(d.date).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric"
                }),
                revenue: d.revenue,
                profit: d.profit,
                count: d.count
            })),
        [r]
    );

    const exportCsv = () => {
        if (!r) return;
        const lines = [
            `SBISMS Sales & Profit Report,${r.period.from} to ${r.period.to}`,
            "",
            "Totals",
            `Sales count,${r.totals.salesCount}`,
            `Revenue,${r.totals.revenue}`,
            `Profit,${r.totals.profit}`,
            `Discounts,${r.totals.discount}`,
            "",
            "By day",
            "date,revenue,profit,transactions",
            ...r.byDay.map((d) => `${d.date},${d.revenue},${d.profit},${d.count}`),
            "",
            "By product",
            "product,quantity,revenue,profit",
            ...r.byProduct.map((p) => `${p.name},${p.quantity},${p.revenue},${p.profit}`)
        ];
        const blob = new Blob([lines.join("\n")], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `sbisms-report-${r.period.from}-to-${r.period.to}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const productColumns = [
        { key: "name", label: "Product" },
        { key: "quantity", label: "Qty Sold", align: "center" },
        { key: "revenue", label: "Revenue", align: "right", render: (p) => money(p.revenue) },
        {
            key: "profit",
            label: "Profit",
            align: "right",
            render: (p) => <strong className="pos">{money(p.profit)}</strong>
        }
    ];

    const saleColumns = [
        { key: "receiptNumber", label: "Receipt", render: (s) => <code className="barcode">{s.receiptNumber}</code> },
        { key: "saleDate", label: "Date", render: (s) => dateTime(s.saleDate) },
        { key: "customerName", label: "Customer" },
        { key: "cashierName", label: "Cashier" },
        { key: "finalAmount", label: "Total", align: "right", render: (s) => money(s.finalAmount) },
        { key: "profit", label: "Profit", align: "right", render: (s) => money(s.profit) }
    ];

    return (
        <div className="page reports-page">
            {/* Tabs + period selector */}
            <div className="report-controls card">
                <div className="report-tabs">
                    {TABS.map((t) => (
                        <button
                            key={t.key}
                            className={`tab-btn${tab === t.key ? " active" : ""}`}
                            onClick={() => setTab(t.key)}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
                <div className="period-pickers">
                    <label>
                        From
                        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
                    </label>
                    <label>
                        To
                        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
                    </label>
                </div>
                <div>
                    <button className="btn btn-outline" onClick={refresh}>
                        ↻ Refresh
                    </button>{" "}
                    <button className="btn btn-outline" onClick={() => window.print()}>
                        🖨 Print
                    </button>{" "}
                    <button className="btn btn-primary" onClick={exportCsv} disabled={!r}>
                        ⬇ Export CSV
                    </button>
                </div>
            </div>

            {loading || !r ? (
                <Skeleton card count={4} />
            ) : (
                <>
                    <div className="kpi-grid four">
                        <div className="stat-card stat-primary">
                            <div className="stat-body">
                                <span className="stat-label">Transactions</span>
                                <span className="stat-value">{r.totals.salesCount}</span>
                            </div>
                        </div>
                        <div className="stat-card stat-success">
                            <div className="stat-body">
                                <span className="stat-label">Revenue</span>
                                <span className="stat-value">{money(r.totals.revenue)}</span>
                            </div>
                        </div>
                        <div className="stat-card stat-info">
                            <div className="stat-body">
                                <span className="stat-label">Profit</span>
                                <span className="stat-value">{money(r.totals.profit)}</span>
                            </div>
                        </div>
                        <div className="stat-card stat-neutral">
                            <div className="stat-body">
                                <span className="stat-label">Discounts Given</span>
                                <span className="stat-value">{money(r.totals.discount)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="card print-area">
                        <header className="card-header">
                            <h3>
                                {TABS.find((t) => t.key === tab)?.label} Breakdown —{" "}
                                {r.period.from} to {r.period.to}
                            </h3>
                        </header>
                        <TrendChart data={chartData} />
                    </div>

                    <div className="report-tables">
                        <div className="card">
                            <header className="card-header">
                                <h3>Top Products</h3>
                            </header>
                            <DataTable
                                columns={productColumns}
                                rows={r.byProduct}
                                pageSize={5}
                                emptyTitle="No product sales in this period"
                                emptyIcon="📊"
                            />
                        </div>

                        <div className="card">
                            <header className="card-header">
                                <h3>Transactions</h3>
                            </header>
                            <DataTable
                                columns={saleColumns}
                                rows={r.sales}
                                pageSize={8}
                                emptyTitle="No transactions in this period"
                                emptyIcon="🧾"
                            />
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default Reports;
