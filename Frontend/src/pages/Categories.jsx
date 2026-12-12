import React, { useMemo, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import useApiData from "../hooks/useApiData";
import categoryService from "../services/categoryService";
import productService from "../services/productService";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
import useAuth from "../hooks/useAuth";

function Categories() {
    const { can } = useAuth();
    const { toast } = useToast();
    const { data, loading, refresh } = useApiData(() => categoryService.getAll());
    const { data: products } = useApiData(() => productService.getAll());

    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ name: "", description: "" });
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(null);
    const [busy, setBusy] = useState(false);

    const productCount = useMemo(() => {
        const map = {};
        ((products?.data) || []).forEach((p) => {
            map[p.categoryId] = (map[p.categoryId] || 0) + 1;
        });
        return map;
    }, [products]);

    const save = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editing) {
                await categoryService.update(editing.id, form);
                toast.success(`Category "${form.name}" updated`);
            } else {
                await categoryService.create(form);
                toast.success(`Category "${form.name}" created`);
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
            await categoryService.delete(deleting.id);
            toast.success(`Category "${deleting.name}" deleted`);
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
        { key: "name", label: "Category", render: (r) => <strong>{r.name}</strong> },
        { key: "description", label: "Description", render: (r) => r.description || "—" },
        {
            key: "count",
            label: "Products",
            align: "center",
            render: (r) => productCount[r.id] || 0
        },
        {
            key: "active",
            label: "Status",
            align: "center",
            render: (r) => (
                <span className={`stock-badge ${r.active ? "stock-OK" : "stock-OUT"}`}>
                    {r.active ? "active" : "inactive"}
                </span>
            )
        }
    ];

    return (
        <div className="page">
            <DataTable
                columns={columns}
                rows={data?.data || []}
                loading={loading}
                emptyTitle="No categories yet"
                emptyMessage="Create categories to organize your catalog."
                emptyIcon="🏷️"
                toolbar={
                    <div className="table-toolbar-inner">
                        <h3 className="table-title">Product Categories</h3>
                        {can("createProduct") && (
                            <button
                                className="btn btn-primary"
                                onClick={() => {
                                    setEditing(null);
                                    setForm({ name: "", description: "" });
                                    setOpen(true);
                                }}
                            >
                                <Plus size={16} /> New Category
                            </button>
                        )}
                    </div>
                }
                rowActions={
                    can("editProduct")
                        ? (row) => (
                                <>
                                    <button
                                        className="icon-btn"
                                        title="Edit"
                                        onClick={() => {
                                            setEditing(row);
                                            setForm({ name: row.name, description: row.description || "" });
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
                            )
                        : undefined
                }
            />

            <Modal
                open={open}
                onClose={() => setOpen(false)}
                title={editing ? `Edit — ${editing.name}` : "New Category"}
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
                        Description
                        <input
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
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
                title="Delete category?"
                message={`"${deleting?.name}" will be removed. Categories in use by products cannot be deleted.`}
                confirmLabel="Delete"
                busy={busy}
            />
        </div>
    );
}

export default Categories;
