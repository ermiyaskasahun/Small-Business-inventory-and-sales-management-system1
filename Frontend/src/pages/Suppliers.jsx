import React, { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Eye } from "lucide-react";
import useApiData from "../hooks/useApiData";
import supplierService from "../services/supplierService";
import purchaseService from "../services/purchaseService";
import DataTable from "../components/DataTable";
import SearchBar from "../components/SearchBar";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
import useAuth from "../hooks/useAuth";
import { money, dateOnly } from "../utils/format";

const EMPTY = { name: "", phone: "", email: "", address: "" };

function Suppliers() {
    const { can } = useAuth();
    const { toast } = useToast();

    const { data, loading, refresh } = useApiData(() => supplierService.getAll());
    const { data: purchasesData } = useApiData(() => purchaseService.getAll());

    const [query, setQuery] = useState("");
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(EMPTY);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(null);
    const [busy, setBusy] = useState(false);
    const [detail, setDetail] = useState(null);

    const purchases = purchasesData?.data || [];

    const rows = useMemo(() => {
        const q = query.trim().toLowerCase();
        let list = data?.data || [];
        if (q) {
            list = list.filter(
                (s) =>
                    s.name.toLowerCase().includes(q) ||
                    (s.phone || "").includes(q) ||
                    (s.email || "").toLowerCase().includes(q)
            );
        }
        return list;
    }, [data, query]);

    const supplierPurchases = (id) =>
        purchases.filter((p) => p.supplierId === id);

    const save = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editing) {
                await supplierService.update(editing.id, form);
                toast.success(`${form.name} updated`);
            } else {
                await supplierService.create(form);
                toast.success(`${form.name} added`);
            }
            setOpen(false);
            refresh();
        } catch (err) {
            toast.error(err.message, "Save failed");
        } finally {
            setSaving(false);
        }
    };

    const remove = async () => {
        setBusy(true);
        try {
            await supplierService.delete(deleting.id);
            toast.success(`${deleting.name} deleted`);
            setDeleting(null);
            refresh();
        } catch (err) {
            toast.error(err.message, "Delete failed");
            setDeleting(null);
        } finally {
            setBusy(false);
        }
    };

    const columns = [
        { key: "name", label: "Supplier", render: (r) => <strong>{r.name}</strong> },
        { key: "phone", label: "Phone" },
        { key: "email", label: "Email" },
        { key: "address", label: "Address" },
        { key: "purchaseCount", label: "Purchases", align: "center" },
        {
            key: "lastPurchaseDate",
            label: "Last Purchase",
            render: (r) => (r.lastPurchaseDate ? dateOnly(r.lastPurchaseDate) : "—")
        }
    ];

    return (
        <div className="page">
            <DataTable
                columns={columns}
                rows={rows}
                loading={loading}
                emptyTitle="No suppliers registered"
                emptyMessage="Add suppliers to record purchases and stock-in deliveries."
                emptyIcon="🚚"
                onRetry={refresh}
                toolbar={
                    <div className="table-toolbar-inner">
                        <SearchBar value={query} onChange={setQuery} placeholder="Search suppliers…" />
                        {can("manageSuppliers") && (
                            <button
                                className="btn btn-primary"
                                onClick={() => {
                                    setEditing(null);
                                    setForm(EMPTY);
                                    setOpen(true);
                                }}
                            >
                                <Plus size={16} /> Add Supplier
                            </button>
                        )}
                    </div>
                }
                rowActions={(row) => (
                    <>
                        <button className="icon-btn" title="Details" onClick={() => setDetail(row)}>
                            <Eye size={15} />
                        </button>
                        {can("manageSuppliers") && (
                            <>
                                <button
                                    className="icon-btn"
                                    title="Edit"
                                    onClick={() => {
                                        setEditing(row);
                                        setForm({
                                            name: row.name,
                                            phone: row.phone || "",
                                            email: row.email || "",
                                            address: row.address || ""
                                        });
                                        setOpen(true);
                                    }}
                                >
                                    <Pencil size={15} />
                                </button>
                                <button
                                    className="icon-btn danger"
                                    title="Delete"
                                    onClick={() => setDeleting(row)}
                                >
                                    <Trash2 size={15} />
                                </button>
                            </>
                        )}
                    </>
                )}
            />

            {/* Detail drawer */}
            <Modal
                open={!!detail}
                onClose={() => setDetail(null)}
                title={detail?.name}
                subtitle="Supplier detail & purchase history"
            >
                {detail && (
                    <div className="entity-detail">
                        <div className="detail-grid">
                            <div><span>Phone</span><strong>{detail.phone || "—"}</strong></div>
                            <div><span>Email</span><strong>{detail.email || "—"}</strong></div>
                            <div><span>Address</span><strong>{detail.address || "—"}</strong></div>
                            <div><span>Total purchases</span><strong>{detail.purchaseCount}</strong></div>
                        </div>
                        <h4>Purchase history</h4>
                        {supplierPurchases(detail.id).length === 0 ? (
                            <p className="muted">No purchases recorded yet.</p>
                        ) : (
                            <table className="data-table plain">
                                <thead>
                                    <tr>
                                        <th>Purchase</th>
                                        <th>Date</th>
                                        <th className="r">Items</th>
                                        <th className="r">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {supplierPurchases(detail.id).map((p) => (
                                        <tr key={p.id}>
                                            <td><code className="barcode">{p.purchaseNumber}</code></td>
                                            <td>{dateOnly(p.purchaseDate)}</td>
                                            <td className="r">{p.items.length}</td>
                                            <td className="r"><strong>{money(p.totalAmount)}</strong></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}
            </Modal>

            {/* Create / edit */}
            <Modal
                open={open}
                onClose={() => setOpen(false)}
                title={editing ? `Edit — ${editing.name}` : "Add Supplier"}
                size="sm"
            >
                <form className="form" onSubmit={save}>
                    <label>
                        Name *
                        <input
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            required
                        />
                    </label>
                    <label>
                        Phone
                        <input
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        />
                    </label>
                    <label>
                        Email
                        <input
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                        />
                    </label>
                    <label>
                        Address
                        <input
                            value={form.address}
                            onChange={(e) => setForm({ ...form, address: e.target.value })}
                        />
                    </label>
                    <div className="modal-footer-inline">
                        <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
                            Cancel
                        </button>
                        <button className="btn btn-primary" disabled={saving}>
                            {saving ? "Saving…" : "Save"}
                        </button>
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                open={!!deleting}
                onClose={() => setDeleting(null)}
                onConfirm={remove}
                title="Delete supplier?"
                message={`"${deleting?.name}" will be removed. Suppliers with purchase history cannot be deleted.`}
                confirmLabel="Delete"
                busy={busy}
            />
        </div>
    );
}

export default Suppliers;
