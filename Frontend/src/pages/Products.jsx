import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, Barcode, ScanLine, Pencil, Trash2 } from "lucide-react";
import useApiData from "../hooks/useApiData";
import productService from "../services/productService";
import categoryService from "../services/categoryService";
import DataTable from "../components/DataTable";
import SearchBar from "../components/SearchBar";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import StockBadge from "../components/StockBadge";
import UnitSelect from "../components/UnitSelect";
import { useToast } from "../context/ToastContext";
import useAuth from "../hooks/useAuth";
import { money } from "../utils/format";

const EMPTY_FORM = {
    name: "",
    sku: "",
    barcode: "",
    categoryId: "",
    costPrice: "",
    sellingPrice: "",
    quantity: "",
    unit: "pcs",
    reorderLevel: "",
    expiryDate: ""
};

function deriveStockStatus(p) {
    if (p.stockStatus) return p.stockStatus;
    if ((p.quantity ?? 0) <= 0) return "OUT";
    if ((p.quantity ?? 0) <= (p.reorderLevel ?? 0)) return "LOW";
    return "OK";
}

function Products() {
    const { can } = useAuth();
    const { toast } = useToast();
    const [params, setParams] = useSearchParams();

    const { data, loading, refresh } = useApiData(() => productService.getAll());
    const { data: cats } = useApiData(() => categoryService.getAll());
    const categories = cats?.data || [];

    const [query, setQuery] = useState(params.get("q") || "");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [stockFilter, setStockFilter] = useState(params.get("filter") === "low" ? "LOW" : "");
    const [modalOpen, setModalOpen] = useState(!!params.get("new"));
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(null);
    const [busyId, setBusyId] = useState(false);

    useEffect(() => {
        if (params.get("new")) {
            setModalOpen(true);
            params.delete("new");
            setParams(params, { replace: true });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const rows = useMemo(() => {
        let list = data?.data || [];
        const q = query.trim().toLowerCase();
        if (q) {
            list = list.filter(
                (p) =>
                    (p.name || "").toLowerCase().includes(q) ||
                    (p.sku || "").toLowerCase().includes(q) ||
                    (p.barcode || "").includes(q) ||
                    (p.categoryName || p.category?.name || "").toLowerCase().includes(q)
            );
        }
        if (categoryFilter) {
            list = list.filter(
                (p) => String(p.categoryId || p.category?.id || "") === categoryFilter
            );
        }
        if (stockFilter) list = list.filter((p) => deriveStockStatus(p) === stockFilter);
        return list;
    }, [data, query, categoryFilter, stockFilter]);

    const openNew = () => {
        setEditing(null);
        setForm(EMPTY_FORM);
        setModalOpen(true);
    };

    const openEdit = (row) => {
        setEditing(row);
        setForm({
            name: row.name,
            sku: row.sku || "",
            barcode: row.barcode || "",
            categoryId: String(row.categoryId || row.category?.id || ""),
            costPrice: row.costPrice,
            sellingPrice: row.sellingPrice,
            quantity: row.quantity,
            unit: row.unit || "pcs",
            reorderLevel: row.reorderLevel,
            expiryDate: row.expiryDate || ""
        });
        setModalOpen(true);
    };

    const generateBarcode = async () => {
        try {
            const res = await productService.generateBarcode();
            setForm((f) => ({ ...f, barcode: res.data.barcode }));
            toast.success("New barcode generated");
        } catch (e) {
            toast.error(e.message, "Barcode");
        }
    };

    const save = async (e) => {
        e.preventDefault();
        const payload = {
            ...form,
            categoryId: Number(form.categoryId) || null,
            costPrice: Number(form.costPrice) || 0,
            sellingPrice: Number(form.sellingPrice) || 0,
            quantity: Number(form.quantity) || 0,
            unit: (form.unit || "").trim() || "pcs",
            reorderLevel: Number(form.reorderLevel) || 0
        };
        setSaving(true);
        try {
            if (editing) {
                await productService.update(editing.id, payload);
                toast.success(`${payload.name} updated`);
            } else {
                await productService.create(payload);
                toast.success(`${payload.name} registered`);
            }
            setModalOpen(false);
            refresh();
        } catch (err) {
            toast.error(err.message, "Save failed");
        } finally {
            setSaving(false);
        }
    };

    const remove = async () => {
        setBusyId(true);
        try {
            await productService.delete(deleting.id);
            toast.success(`${deleting.name} deleted`);
            setDeleting(null);
            refresh();
        } catch (err) {
            toast.error(err.message, "Delete failed");
            setDeleting(null);
        } finally {
            setBusyId(false);
        }
    };

    const columns = [
        {
            key: "name",
            label: "Product",
            render: (r) => (
                <div className="cell-product">
                    <strong>{r.name}</strong>
                    <span className="muted small">
                        {r.sku || "—"} · {r.categoryName || r.category?.name || "Uncategorized"}
                    </span>
                </div>
            )
        },
        { key: "barcode", label: "Barcode", render: (r) => <code className="barcode">{r.barcode || "—"}</code> },
        { key: "costPrice", label: "Cost", render: (r) => money(r.costPrice), align: "right" },
        { key: "sellingPrice", label: "Price", render: (r) => money(r.sellingPrice), align: "right" },
        {
            key: "quantity",
            label: "Stock",
            align: "center",
            render: (r) => (
                <div className="cell-stock">
                    <strong>{r.quantity} {r.unit || "pcs"}</strong>
                    <span className="muted small">min {r.reorderLevel} {r.unit || "pcs"}</span>
                </div>
            )
        },
        { key: "stockStatus", label: "Status", align: "center", render: (r) => <StockBadge status={deriveStockStatus(r)} /> },
        {
            key: "stockValue",
            label: "Stock Value",
            render: (r) => money(r.stockValue ?? (Number(r.quantity || 0) * Number(r.costPrice || 0))),
            align: "right"
        }
    ];

    return (
        <div className="page">
            <DataTable
                columns={columns}
                rows={rows}
                loading={loading}
                error={null}
                onRetry={refresh}
                emptyTitle="No products found"
                emptyMessage="Register your first product to start selling and tracking stock."
                emptyIcon="📦"
                toolbar={
                    <div className="table-toolbar-inner">
                        <SearchBar
                            value={query}
                            onChange={setQuery}
                            placeholder="Search by name, SKU or barcode…"
                        />
                        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                            <option value="">All categories</option>
                            {categories.map((c) => (
                                <option key={c.id} value={String(c.id)}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                        <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}>
                            <option value="">All stock levels</option>
                            <option value="OK">In stock</option>
                            <option value="LOW">Low stock</option>
                            <option value="OUT">Out of stock</option>
                        </select>
                        {can("createProduct") && (
                            <button className="btn btn-primary" onClick={openNew}>
                                <Plus size={16} /> Add Product
                            </button>
                        )}
                    </div>
                }
                rowActions={
                    can("editProduct") || can("deleteProduct")
                        ? (row) => (
                                <>
                                    {can("editProduct") && (
                                        <button
                                            className="icon-btn"
                                            title="Edit"
                                            onClick={() => openEdit(row)}
                                        >
                                            <Pencil size={15} />
                                        </button>
                                    )}
                                    {can("deleteProduct") && (
                                        <button
                                            className="icon-btn danger"
                                            title="Delete"
                                            onClick={() => setDeleting(row)}
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    )}
                                </>
                            )
                        : undefined
                }
            />

            {/* Add / Edit product modal */}
            <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editing ? `Edit — ${editing.name}` : "Register New Product"}
                subtitle="Pricing, stock threshold and barcode/SKU"
                size="lg"
            >
                <form className="form-grid" onSubmit={save}>
                    <div className="form-row">
                        <label>
                            Product name *
                            <input
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                placeholder="e.g. Paracetamol 500mg (box)"
                                required
                            />
                        </label>
                        <label>
                            Category *
                            <select
                                value={form.categoryId}
                                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                                required
                            >
                                <option value="">Select category…</option>
                                {categories.map((c) => (
                                    <option key={c.id} value={String(c.id)}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <div className="form-row three">
                        <label>
                            SKU
                            <input
                                value={form.sku}
                                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                                placeholder="e.g. PHA-001"
                            />
                        </label>
                        <label>
                            Barcode
                            <div className="barcode-input">
                                <input
                                    value={form.barcode}
                                    onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                                    placeholder="Scan or generate"
                                />
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline"
                                    onClick={generateBarcode}
                                    title="Generate barcode"
                                >
                                    <Barcode size={14} />
                                </button>
                            </div>
                        </label>
                        <label>
                            Expiry date
                            <input
                                type="date"
                                value={form.expiryDate || ""}
                                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                            />
                        </label>
                    </div>

                    <div className="form-row three">
                        <label>
                            Cost price *
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={form.costPrice}
                                onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
                                required
                            />
                        </label>
                        <label>
                            Selling price *
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={form.sellingPrice}
                                onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
                                required
                            />
                        </label>
                        <label>
                            Current quantity
                            <input
                                type="number"
                                min="0"
                                value={form.quantity}
                                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                            />
                        </label>
                    </div>

                    <div className="form-row">
                        <label>
                            Unit of Measurement *
                            <UnitSelect
                                value={form.unit}
                                onChange={(unit) => setForm({ ...form, unit })}
                            />
                        </label>
                        <label>
                            Reorder level (low-stock threshold) *
                            <input
                                type="number"
                                min="0"
                                value={form.reorderLevel}
                                onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })}
                                required
                            />
                            <span className="field-hint">
                                <AlertHint /> An alert appears when stock falls to this level.
                            </span>
                        </label>
                    </div>

                    <div className="modal-footer-inline">
                        <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                            Cancel
                        </button>
                        <button className="btn btn-primary" disabled={saving}>
                            {saving ? "Saving…" : editing ? "Save changes" : "Register product"}
                        </button>
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                open={!!deleting}
                onClose={() => setDeleting(null)}
                onConfirm={remove}
                title="Delete product?"
                message={`${deleting?.name} will be removed from the catalog. Sales history is preserved.`}
                confirmLabel="Delete"
                busy={busyId}
            />
        </div>
    );
}

const AlertHint = () => <span className="hint-icon">ⓘ</span>;

export default Products;
