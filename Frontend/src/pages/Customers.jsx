import React, { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Eye } from "lucide-react";
import useApiData from "../hooks/useApiData";
import customerService from "../services/customerService";
import saleService from "../services/saleService";
import DataTable from "../components/DataTable";
import SearchBar from "../components/SearchBar";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
import useAuth from "../hooks/useAuth";
import { money, dateTime } from "../utils/format";

const EMPTY = { fullName: "", phone: "", email: "", address: "" };

function Customers() {
    const { can } = useAuth();
    const { toast } = useToast();

    const { data, loading, refresh } = useApiData(() => customerService.getAll());
    const { data: salesData } = useApiData(() => saleService.getAll());
    const sales = salesData?.data || [];

    const [query, setQuery] = useState("");
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(EMPTY);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(null);
    const [busy, setBusy] = useState(false);
    const [detail, setDetail] = useState(null);

    const rows = useMemo(() => {
        const q = query.trim().toLowerCase();
        let list = data?.data || [];
        if (q) {
            list = list.filter(
                (c) =>
                    c.fullName.toLowerCase().includes(q) ||
                    (c.phone || "").includes(q)
            );
        }
        return list;
    }, [data, query]);

    const customerSales = (id) => sales.filter((s) => s.customerId === id);

    const save = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editing) {
                await customerService.update(editing.id, form);
                toast.success(`${form.fullName} updated`);
            } else {
                await customerService.create(form);
                toast.success(`${form.fullName} added`);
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
            await customerService.delete(deleting.id);
            toast.success(`${deleting.fullName} deleted`);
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
        { key: "fullName", label: "Customer", render: (r) => <strong>{r.fullName}</strong> },
        { key: "phone", label: "Phone", render: (r) => r.phone || "—" },
        { key: "email", label: "Email", render: (r) => r.email || "—" },
        { key: "purchaseCount", label: "Purchases", align: "center" },
        { key: "totalSpent", label: "Total Spent", align: "right", render: (r) => money(r.totalSpent) },
        {
            key: "creditBalance",
            label: "Credit Balance",
            align: "right",
            render: (r) => (
                <strong className={r.creditBalance > 0 ? "neg" : ""}>
                    {r.creditBalance > 0 ? money(r.creditBalance) : "—"}
                </strong>
            )
        }
    ];

    return (
        <div className="page">
            <DataTable
                columns={columns}
                rows={rows}
                loading={loading}
                emptyTitle="No customers registered"
                emptyMessage="Add customers to track purchases and credit."
                emptyIcon="👥"
                onRetry={refresh}
                toolbar={
                    <div className="table-toolbar-inner">
                        <SearchBar value={query} onChange={setQuery} placeholder="Search customers…" />
                        {can("manageCustomers") && (
                            <button
                                className="btn btn-primary"
                                onClick={() => {
                                    setEditing(null);
                                    setForm(EMPTY);
                                    setOpen(true);
                                }}
                            >
                                <Plus size={16} /> Add Customer
                            </button>
                        )}
                    </div>
                }
                rowActions={(row) => (
                    <>
                        <button className="icon-btn" title="Details" onClick={() => setDetail(row)}>
                            <Eye size={15} />
                        </button>
                        {can("manageCustomers") && (
                            <>
                                <button
                                    className="icon-btn"
                                    title="Edit"
                                    onClick={() => {
                                        setEditing(row);
                                        setForm({
                                            fullName: row.fullName,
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
                title={detail?.fullName}
                subtitle="Customer detail & purchase history"
            >
                {detail && (
                    <div className="entity-detail">
                        <div className="detail-grid">
                            <div><span>Phone</span><strong>{detail.phone || "—"}</strong></div>
                            <div><span>Email</span><strong>{detail.email || "—"}</strong></div>
                            <div><span>Address</span><strong>{detail.address || "—"}</strong></div>
                            <div><span>Total spent</span><strong>{money(detail.totalSpent)}</strong></div>
                            <div><span>Purchases</span><strong>{detail.purchaseCount}</strong></div>
                            <div>
                                <span>Credit balance</span>
                                <strong className={detail.creditBalance > 0 ? "neg" : ""}>
                                    {money(detail.creditBalance)}
                                </strong>
                            </div>
                        </div>
                        <h4>Purchase history</h4>
                        {customerSales(detail.id).length === 0 ? (
                            <p className="muted">No purchases recorded yet.</p>
                        ) : (
                            <table className="data-table plain">
                                <thead>
                                    <tr>
                                        <th>Receipt</th>
                                        <th>Date</th>
                                        <th>Payment</th>
                                        <th className="r">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {customerSales(detail.id).map((s) => (
                                        <tr key={s.id}>
                                            <td><code className="barcode">{s.receiptNumber}</code></td>
                                            <td>{dateTime(s.saleDate)}</td>
                                            <td>{s.paymentMethod}</td>
                                            <td className="r"><strong>{money(s.finalAmount)}</strong></td>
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
                title={editing ? `Edit — ${editing.fullName}` : "Add Customer"}
                size="sm"
            >
                <form className="form" onSubmit={save}>
                    <label>
                        Full name *
                        <input
                            value={form.fullName}
                            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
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
                title="Delete customer?"
                message={`"${deleting?.fullName}" will be removed from the directory.`}
                confirmLabel="Delete"
                busy={busy}
            />
        </div>
    );
}

export default Customers;
