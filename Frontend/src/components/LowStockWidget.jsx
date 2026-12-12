import React from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle } from "lucide-react";
import Skeleton from "./Skeleton";
import useApiData from "../hooks/useApiData";
import stockService from "../services/stockService";
import { money } from "../utils/format";

/**
 * Dashboard low-stock alerts widget. Links directly to the
 * inventory restock view.
 */
function LowStockWidget() {
    const navigate = useNavigate();
    const { data, loading } = useApiData(() => stockService.getLowStock());
    const items = (data?.data || []).slice(0, 5);

    return (
        <div className="card low-stock-widget">
            <header className="card-header">
                <h3>
                    <AlertTriangle size={17} className="warn-icon" /> Low-Stock Alerts
                </h3>
                {items.length > 0 && (
                    <button
                        className="btn btn-sm btn-outline"
                        onClick={() => navigate("/inventory?filter=low")}
                    >
                        View all
                    </button>
                )}
            </header>

            {loading ? (
                <Skeleton rows={4} />
            ) : items.length === 0 ? (
                <p className="all-clear">✓ All products are above their reorder level.</p>
            ) : (
                <ul className="low-stock-list">
                    {items.map((p) => (
                        <li key={p.id} onClick={() => navigate(`/inventory?filter=low`)} role="button">
                            <div className="ls-info">
                                <strong>{p.name}</strong>
                                <span className="ls-meta">
                                    {p.sku || "—"} · {p.categoryName || p.category?.name || "Uncategorized"}
                                </span>
                            </div>
                            <div className="ls-qty">
                                <span className="ls-count">{p.quantity} {p.unit || "pcs"} left</span>
                                <span className="ls-threshold">reorder at {p.reorderLevel} {p.unit || "pcs"}</span>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default LowStockWidget;
