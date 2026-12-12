import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowDownToLine, ArrowUpFromLine, SlidersHorizontal } from "lucide-react";
import useApiData from "../hooks/useApiData";
import stockService from "../services/stockService";
import productService from "../services/productService";
import DataTable from "../components/DataTable";
import SearchBar from "../components/SearchBar";
import Modal from "../components/Modal";
import UnitSelect from "../components/UnitSelect";
import { useToast } from "../context/ToastContext";
import useAuth from "../hooks/useAuth";
import { dateTime } from "../utils/format";

function stockStatusOf(p) {
    if (p.stockStatus) return p.stockStatus;
    if ((p.quantity ?? 0) <= 0) return "OUT";
    if ((p.quantity ?? 0) <= (p.reorderLevel ?? 0)) return "LOW";
    return "OK";
}

const MOVEMENT_TYPES = ["STOCK_IN", "STOCK_OUT", "ADJUSTMENT", "SALE", "RETURN"];
const REASONS = {
    STOCK_IN: ["Supplier delivery", "Restock", "Found stock", "Customer return"],
    STOCK_OUT: ["Damaged items", "Expired batch", "Theft / loss", "Internal use"],
    ADJUSTMENT: ["Stock count correction", "Damaged items", "System correction"]
};

function Inventory() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [params] = useSearchParams();

    const { data: productsData, loading: prodLoading, refresh: refreshProducts } =
        useApiData(() => productService.getAll());
    const { data: movementsData, loading, refresh: refreshMovements } =
        useApiData(() => stockService.getMovements());

    const [query, setQuery] = useState("");
    const [typeFilter, setTypeFilter] = useState("");
    const [lowOnly, setLowOnly] = useState(params.get("filter") === "low");
    const [modal, setModal] = useState(null); // { mode: 'in'|'out'|'adjust' }
    const [form, setForm] = useState({ productId: "", quantity: "", unit: "pcs", reason: "" });
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (params.get("filter") === "low") setLowOnly(true);
    }, [params]);

    const products = productsData?.data || [];

    const lowStockList = useMemo(
        () => products.filter((p) => stockStatusOf(p) !== "OK"),
        [products]
    );

    const movements = useMemo(() => {
        let list = movementsData?.data || [];
        if (typeFilter) list = list.filter((m) => m.movementType === typeFilter);
        const q = query.trim().toLowerCase();
        if (q) {
            list = list.filter(
                (m) =>
                    (m.productName || m.product?.name || "").toLowerCase().includes(q) ||
                    (m.reason || "").toLowerCase().includes(q)
            );
        }
        return list;
    }, [movementsData, typeFilter, query]);

    const openOp = (mode) => {
        const defaultProd = lowOnly && lowStockList[0] ? lowStockList[0] : null;
        setForm({
            productId: defaultProd ? String(defaultProd.id) : "",
            quantity: "",
            unit: defaultProd?.unit || "pcs",
            reason: ""
        });
        setModal({ mode });
    };

    const submitOp = async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
            const movementType = modal.mode === "in" ? "STOCK_IN" : modal.mode === "out" ? "STOCK_OUT" : "ADJUSTMENT";
            await stockService.movement({
                productId: Number(form.productId),
                movementType,
                quantity: Number(form.quantity),
                unit: (form.unit || "").trim() || "pcs",
                reason: form.reason,
                performedBy: user?.id
            });
            toast.success(
                `${movementType === "STOCK_IN" ? "Stock received" : movementType === "STOCK_OUT" ? "Stock removed" : "Stock adjusted"} successfully`
            );
            setModal(null);
            refreshProducts();
            refreshMovements();
        } catch (err) {
            toast.error(err.message, "Operation failed");
        } finally {
            setBusy(false);
        }
    };

    const movementColumns = [
        {
            key: "movementDate",
            label: "Date & Time",
            render: (r) => <span className="nowrap">{dateTime(r.movementDate || r.createdAt)}</span>
        },
        {
            key: "productName",
            label: "Product",
            render: (r) => r.productName || r.product?.name || "—"
        },
        {
            key: "movementType",
            label: "Type",
            render: (r) => (
                <span className={`mv-badge mv-${r.movementType}`}>
                    {r.movementType.replace("_", " ")}
                </span>
            )
        },
        {
            key: "quantity",
            label: "Qty",
            align: "right",
            render: (r) => {
                const unit = r.unit || r.product?.unit || "pcs";
                return (
                    <strong className={r.quantity < 0 ? "neg" : "pos"}>
                        {r.quantity > 0 ? `+${r.quantity}` : r.quantity} {unit}
                    </strong>
                );
            }
        },
        { key: "reason", label: "Reason" },
        {
            key: "performedByName",
            label: "Operator",
            render: (r) => {
                const name = r.performedByName || r.performedBy?.fullName || "—";
                const opRole = r.performedByRole || r.performedBy?.role || "";
                return (
                    <div className="cell-product">
                        <span>{name}</span>
                        {opRole && <span className="muted small">{opRole.replace("_", " ")}</span>}
                    </div>
                );
            }
        }
    ];

    const modeLabel = { in: "Stock-In", out: "Stock-Out", adjust: "Adjustment" }[modal?.mode];

    return (
        <div className="page">
            {/* Operations bar */}
            <div className="page-actions">
                <button className="btn btn-primary" onClick={() => openOp("in")}>
                    <ArrowDownToLine size={16} /> Stock-In
                </button>
                <button className="btn btn-outline" onClick={() => openOp("out")}>
                    <ArrowUpFromLine size={16} /> Stock-Out
                </button>
                <button className="btn btn-outline" onClick={() => openOp("adjust")}>
                    <SlidersHorizontal size={16} /> Adjustment
                </button>
                <label className="toggle-label">
                    <input
                        type="checkbox"
                        checked={lowOnly}
                        onChange={(e) => setLowOnly(e.target.checked)}
                    />
                    Show low-stock products only
                </label>
            </div>

            {/* Low stock / current stock panel */}
            <div className="card">
                <header className="card-header">
                    <h3>
                        {lowOnly ? "⚠️ Low-Stock Products" : "Current Stock Levels"}
                    </h3>
                    <span className="muted small">
                        {lowOnly
                            ? `${lowStockList.length} product(s) at or below reorder level`
                            : `${products.length} products tracked`}
                    </span>
                </header>

                {(lowOnly ? lowStockList : products).length === 0 ? (
                    <p className="muted pad">Nothing to show. {lowOnly && "All stock is healthy ✓"}</p>
                ) : (
                    <div className="stock-cards">
                        {(lowOnly ? lowStockList : products).slice(0, 12).map((p) => (
                            <div key={p.id} className={`stock-card st-${stockStatusOf(p)}`}>
                                <strong title={p.name}>{p.name}</strong>
                                <span className="muted small">
                                    {p.sku || "—"} · {p.categoryName || p.category?.name || "Uncategorized"}
                                </span>
                                <div className="sc-qty">
                                    <b>{p.quantity} {p.unit || "pcs"}</b> in stock
                                </div>
                                <div className="sc-reorder">
                                    reorder at {p.reorderLevel} {p.unit || "pcs"}
                                </div>
                                {p.quantity <= p.reorderLevel && (
                                    <button
                                        className="btn btn-sm btn-outline"
                                        onClick={() => {
                                            setForm({
                                                productId: String(p.id),
                                                quantity: String(Math.max(1, p.reorderLevel * 2)),
                                                unit: p.unit || "pcs",
                                                reason: "Restock"
                                            });
                                            setModal({ mode: "in" });
                                        }}
                                    >
                                        Restock
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
                {prodLoading && <p className="muted">Loading stock…</p>}
            </div>

            {/* Movement history */}
            <div className="spacer" />

            <DataTable
                columns={movementColumns}
                rows={movements}
                loading={loading}
                emptyTitle="No stock movements"
                emptyMessage="Movements appear here after stock-in, stock-out, sales and returns."
                emptyIcon="🕒"
                onRetry={refreshMovements}
                toolbar={
                    <div className="table-toolbar-inner">
                        <SearchBar value={query} onChange={setQuery} placeholder="Search product or reason…" />
                        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                            <option value="">All movement types</option>
                            {MOVEMENT_TYPES.map((t) => (
                                <option key={t} value={t}>
                                    {t.replace("_", " ")}
                                </option>
                            ))}
                        </select>
                    </div>
                }
            />

            {/* Stock operation modal */}
            <Modal
                open={!!modal}
                onClose={() => setModal(null)}
                title={`${modeLabel} — record operation`}
                subtitle="Select the product, quantity and reason"
                size="sm"
            >
                <form className="form" onSubmit={submitOp}>
                    <label>
                        Product *
                        <select
                            value={form.productId}
                            onChange={(e) => {
                                const prod = products.find((p) => String(p.id) === e.target.value);
                                setForm({
                                    ...form,
                                    productId: e.target.value,
                                    unit: prod?.unit || "pcs"
                                });
                            }}
                            required
                        >
                            <option value="">Select product…</option>
                            {products.map((p) => (
                                <option key={p.id} value={String(p.id)}>
                                    {p.name} (stock: {p.quantity} {p.unit || "pcs"})
                                </option>
                            ))}
                        </select>
                    </label>
                    <div className="form-row two">
                        <label>
                            Quantity *
                            <input
                                type="number"
                                min="1"
                                value={form.quantity}
                                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                                required
                            />
                        </label>
                        <label>
                            Unit of Measurement
                            <UnitSelect
                                value={form.unit}
                                onChange={(unit) => setForm({ ...form, unit })}
                            />
                        </label>
                    </div>
                    <label>
                        Reason
                        <select
                            value={form.reason}
                            onChange={(e) => setForm({ ...form, reason: e.target.value })}
                        >
                            <option value="">Select reason…</option>
                            {(REASONS[modal?.mode === "in" ? "STOCK_IN" : modal?.mode === "out" ? "STOCK_OUT" : "ADJUSTMENT"] || []).map((r) => (
                                <option key={r} value={r}>
                                    {r}
                                </option>
                            ))}
                            <option value="Other">Other</option>
                        </select>
                    </label>
                    <div className="modal-footer-inline">
                        <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>
                            Cancel
                        </button>
                        <button className="btn btn-primary" disabled={busy}>
                            {busy ? "Processing…" : "Confirm"}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}

export default Inventory;
