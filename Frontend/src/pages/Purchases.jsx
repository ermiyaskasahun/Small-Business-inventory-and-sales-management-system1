import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import useApiData from "../hooks/useApiData";
import purchaseService from "../services/purchaseService";
import supplierService from "../services/supplierService";
import productService from "../services/productService";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import { useToast } from "../context/ToastContext";
import useAuth from "../hooks/useAuth";
import { money, dateTime } from "../utils/format";

/**
 * Purchases (Stock-In): record supplier deliveries with multiple line
 * items. Completing a purchase increments product stock and logs
 * movements - mirroring the Purchase / PurchaseItem entities.
 */
function Purchases() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [params] = useSearchParams();

    const { data, loading, refresh } = useApiData(() => purchaseService.getAll());
    const { data: suppliersData } = useApiData(() => supplierService.getAll());
    const { data: productsData, refresh: refreshProducts } = useApiData(() =>
        productService.getAll()
    );
    const suppliers = suppliersData?.data || [];
    const products = productsData?.data || [];

    const [open, setOpen] = useState(!!params.get("new"));
    const [supplierId, setSupplierId] = useState("");
    const [reason, setReason] = useState("Supplier delivery");
    const [lines, setLines] = useState([{ productId: "", quantity: "", unitCost: "" }]);
    const [busy, setBusy] = useState(false);
    const [detail, setDetail] = useState(null);

    const rows = useMemo(() => data?.data || [], [data]);

    const linesTotal = +lines
        .reduce((t, l) => {
            if (!l.productId) return t;
            const p = products.find((x) => x.id === Number(l.productId));
            const cost = Number(l.unitCost) || (p ? p.costPrice : 0);
            return t + cost * (Number(l.quantity) || 0);
        }, 0)
        .toFixed(2);

    const setLine = (idx, patch) => {
        setLines((ls) => ls.map((l, i) => (i === idx ? { ...l, ...patch } : l)));
    };

    const createPurchase = async (e) => {
        e.preventDefault();
        const valid = lines.filter((l) => l.productId && Number(l.quantity) > 0);
        if (!supplierId) return toast.warning("Select a supplier");
        if (!valid.length) return toast.warning("Add at least one line item");

        setBusy(true);
        try {
            await purchaseService.create({
                supplierId: Number(supplierId),
                receivedBy: user?.id,
                reason,
                items: valid.map((l) => ({
                    productId: Number(l.productId),
                    quantity: Number(l.quantity),
                    unitCost: Number(l.unitCost) || undefined
                }))
            });
            toast.success("Purchase recorded — stock updated", "Stock-In");
            setOpen(false);
            setSupplierId("");
            setLines([{ productId: "", quantity: "", unitCost: "" }]);
            refresh();
            refreshProducts();
        } catch (err) {
            toast.error(err.message, "Purchase failed");
        } finally {
            setBusy(false);
        }
    };

    const columns = [
        { key: "purchaseNumber", label: "Purchase", render: (r) => <code className="barcode">{r.purchaseNumber}</code> },
        { key: "purchaseDate", label: "Date", render: (r) => dateTime(r.purchaseDate || r.createdAt) },
        { key: "supplierName", label: "Supplier" },
        { key: "receivedByName", label: "Received By" },
        {
            key: "items",
            label: "Items",
            render: (r) => `${r.items.length} line(s)`
        },
        { key: "totalAmount", label: "Total", align: "right", render: (r) => <strong>{money(r.totalAmount)}</strong> }
    ];

    return (
        <div className="page">
            <div className="page-actions">
                <button className="btn btn-primary" onClick={() => setOpen(true)}>
                    <Plus size={16} /> Record Purchase (Stock-In)
                </button>
            </div>

            <DataTable
                columns={columns}
                rows={rows}
                loading={loading}
                emptyTitle="No purchases recorded"
                emptyMessage="Record supplier deliveries to bring stock in."
                emptyIcon="🚚"
                onRetry={refresh}
                rowActions={(row) => (
                    <button className="icon-btn" title="View" onClick={() => setDetail(row)}>
                        👁
                    </button>
                )}
            />

            <Modal
                open={open}
                onClose={() => setOpen(false)}
                title="Record Purchase (Stock-In)"
                subtitle="Supplier delivery — stock is incremented on save"
                size="lg"
            >
                <form className="form" onSubmit={createPurchase}>
                    <div className="form-row two">
                        <label>
                            Supplier *
                            <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} required>
                                <option value="">Select supplier…</option>
                                {suppliers.map((s) => (
                                    <option key={s.id} value={String(s.id)}>
                                        {s.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Reason
                            <input value={reason} onChange={(e) => setReason(e.target.value)} />
                        </label>
                    </div>

                    <div className="purchase-lines">
                        <div className="pl-header">
                            <span>Product</span>
                            <span>Qty</span>
                            <span>Unit cost</span>
                            <span />
                        </div>
                        {lines.map((l, idx) => (
                            <div key={idx} className="pl-row">
                                <select
                                    value={l.productId}
                                    onChange={(e) => {
                                        const p = products.find((x) => x.id === Number(e.target.value));
                                        setLine(idx, {
                                            productId: e.target.value,
                                            unitCost: l.unitCost || (p ? String(p.costPrice) : "")
                                        });
                                    }}
                                >
                                    <option value="">Select…</option>
                                    {products.map((p) => (
                                        <option key={p.id} value={String(p.id)}>
                                            {p.name}
                                        </option>
                                    ))}
                                </select>
                                <input
                                    type="number"
                                    min="1"
                                    placeholder="Qty"
                                    value={l.quantity}
                                    onChange={(e) => setLine(idx, { quantity: e.target.value })}
                                />
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    placeholder="Cost"
                                    value={l.unitCost}
                                    onChange={(e) => setLine(idx, { unitCost: e.target.value })}
                                />
                                <button
                                    type="button"
                                    className="icon-btn danger"
                                    onClick={() => setLines((ls) => ls.filter((_, i) => i !== idx))}
                                    aria-label="Remove line"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        ))}
                        <button
                            type="button"
                            className="btn btn-sm btn-outline"
                            onClick={() => setLines((ls) => [...ls, { productId: "", quantity: "", unitCost: "" }])}
                        >
                            + Add line
                        </button>
                    </div>

                    <div className="refund-summary">
                        <span>Purchase total</span>
                        <strong>{money(linesTotal)}</strong>
                    </div>

                    <div className="modal-footer-inline">
                        <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
                            Cancel
                        </button>
                        <button className="btn btn-primary" disabled={busy}>
                            {busy ? "Saving…" : "Record purchase"}
                        </button>
                    </div>
                </form>
            </Modal>

            <Modal
                open={!!detail}
                onClose={() => setDetail(null)}
                title={`Purchase ${detail?.purchaseNumber}`}
                subtitle={detail ? `${dateTime(detail.purchaseDate)} · ${detail.supplierName}` : ""}
            >
                {detail && (
                    <table className="data-table plain">
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th className="r">Qty</th>
                                <th className="r">Unit cost</th>
                                <th className="r">Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            {detail.items.map((i) => (
                                <tr key={i.productId}>
                                    <td>{i.name}</td>
                                    <td className="r">{i.quantity}</td>
                                    <td className="r">{money(i.unitCost)}</td>
                                    <td className="r">{money(i.subtotal)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </Modal>
        </div>
    );
}

export default Purchases;
