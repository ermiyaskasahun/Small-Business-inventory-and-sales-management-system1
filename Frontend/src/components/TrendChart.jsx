import React from "react";

/**
 * Lightweight dependency-free SVG bar/line chart for the dashboard
 * sales & profit trend. series: [{ label, values: [{ revenue, profit }] }]
 */
function TrendChart({ data }) {
    if (!data || !data.length) {
        return (
            <div className="chart-empty">
                <p>No sales recorded in the last 7 days.</p>
            </div>
        );
    }

    const W = 640;
    const H = 220;
    const pad = { top: 16, right: 12, bottom: 28, left: 44 };
    const max = Math.max(...data.map((d) => d.revenue), 1);
    const chartW = W - pad.left - pad.right;
    const chartH = H - pad.top - pad.bottom;
    const bw = chartW / data.length;

    const y = (v) => pad.top + chartH - (v / max) * chartH;

    // profit area line
    const maxProfit = Math.max(...data.map((d) => d.profit), 1);
    const profitPoints = data
        .map((d, i) => `${pad.left + bw * i + bw / 2},${pad.top + chartH - (d.profit / maxProfit) * chartH}`)
        .join(" ");

    return (
        <div className="trend-chart">
            <div className="chart-legend">
                <span className="legend-item">
                    <i className="legend-swatch revenue" /> Revenue
                </span>
                <span className="legend-item">
                    <i className="legend-swatch profit" /> Profit
                </span>
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Sales and profit trend">
                <defs>
                    <linearGradient id="sbismsRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4f46e5" />
                        <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.72" />
                    </linearGradient>
                </defs>
                {/* grid lines */}
                {[0.25, 0.5, 0.75, 1].map((f) => (
                    <g key={f}>
                        <line
                            x1={pad.left}
                            x2={W - pad.right}
                            y1={y(max * f)}
                            y2={y(max * f)}
                            className="grid-line"
                        />
                        <text x={pad.left - 6} y={y(max * f) + 4} className="axis-label" textAnchor="end">
                            {Math.round(max * f)}
                        </text>
                    </g>
                ))}

                {/* revenue bars */}
                {data.map((d, i) => (
                    <rect
                        key={d.date}
                        x={pad.left + bw * i + bw * 0.18}
                        y={y(d.revenue)}
                        width={bw * 0.64}
                        height={pad.top + chartH - y(d.revenue)}
                        className="bar-revenue"
                        fill="url(#sbismsRevenueGrad)"
                        rx="4"
                    >
                        <title>{`${d.label}: revenue ${d.revenue}`}</title>
                    </rect>
                ))}

                {/* profit line */}
                <polyline points={profitPoints} className="line-profit" fill="none" />

                {/* x labels */}
                {data.map((d, i) => (
                    <text
                        key={d.date}
                        x={pad.left + bw * i + bw / 2}
                        y={H - 8}
                        className="axis-label"
                        textAnchor="middle"
                    >
                        {d.label}
                    </text>
                ))}
            </svg>
        </div>
    );
}

export default TrendChart;
