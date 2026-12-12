import React, { useMemo, useState } from "react";
import { Plus, Pencil, ShieldCheck } from "lucide-react";
import useApiData from "../hooks/useApiData";
import userService from "../services/userService";
import DataTable from "../components/DataTable";
import SearchBar from "../components/SearchBar";
import Modal from "../components/Modal";
import RoleBadge from "../components/RoleBadge";
import ConfirmDialog from "../components/ConfirmDialog";
import CredentialRequestsPanel from "../components/CredentialRequestsPanel";
import { useToast } from "../context/ToastContext";
import useAuth from "../hooks/useAuth";
import { dateOnly } from "../utils/format";
import { ROLES, ROLE_LABELS, PERMISSION_MATRIX, ROUTE_ACCESS } from "../utils/permissions";

const EMPTY = { fullName: "", username: "", password: "", role: "CASHIER", email: "" };

function UserManagement() {
    const { user: me } = useAuth();
    const { toast } = useToast();
    const { data, loading, refresh } = useApiData(() => userService.getAll());

    const [query, setQuery] = useState("");
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(EMPTY);
    const [saving, setSaving] = useState(false);
    const [deactivating, setDeactivating] = useState(null);
    const [busy, setBusy] = useState(false);
    const [matrixOpen, setMatrixOpen] = useState(true);

    const rows = useMemo(() => {
        const q = query.trim().toLowerCase();
        let list = data?.data || [];
        if (q) {
            list = list.filter(
                (u) =>
                    u.fullName.toLowerCase().includes(q) ||
                    u.username.toLowerCase().includes(q) ||
                    (u.role || "").toLowerCase().includes(q)
            );
        }
        return list;
    }, [data, query]);

    const save = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = { ...form };
            if (!payload.password) delete payload.password;
            if (editing) {
                await userService.update(editing.id, payload);
                toast.success(`${payload.fullName} updated`);
            } else {
                await userService.create(payload);
                toast.success(`${payload.fullName} created`);
            }
            setOpen(false);
            refresh();
        } catch (err) {
            toast.error(err.message, "Save failed");
        } finally {
            setSaving(false);
        }
    };

    const changeRole = async (row, role) => {
        try {
            await userService.updateRole(row.id, role);
            toast.success(`${row.fullName} is now ${ROLE_LABELS[role]}`);
            refresh();
        } catch (err) {
            toast.error(err.message, "Role change failed");
        }
    };

    const toggleActive = async (row) => {
        setBusy(true);
        try {
            await userService.toggleActive(row.id, !row.active);
            toast.success(`${row.fullName} ${row.active ? "deactivated" : "activated"}`);
            setDeactivating(null);
            refresh();
        } catch (err) {
            toast.error(err.message);
            setDeactivating(null);
        } finally {
            setBusy(false);
        }
    };

    const columns = [
        {
            key: "fullName",
            label: "User",
            render: (r) => (
                <div className="cell-product">
                    <strong>{r.fullName}</strong>
                    <span className="muted small">@{r.username}{r.email ? ` · ${r.email}` : ""}</span>
                </div>
            )
        },
        {
            key: "role",
            label: "Role",
            render: (r) => <RoleBadge role={r.role} />
        },
        {
            key: "nav",
            label: "Can Access",
            render: (r) => (
                <span className="muted small">
                    {Object.entries(ROUTE_ACCESS)
                        .filter(([, roles]) => roles.includes(r.role))
                        .map(([key]) => key)
                        .join(", ")}
                </span>
            )
        },
        { key: "createdAt", label: "Since", render: (r) => dateOnly(r.createdAt) },
        {
            key: "active",
            label: "Status",
            align: "center",
            render: (r) => (
                <span className={`stock-badge ${r.active ? "stock-OK" : "stock-OUT"}`}>
                    {r.active ? "active" : "disabled"}
                </span>
            )
        }
    ];

    return (
        <div className="page">
            <DataTable
                columns={columns}
                rows={rows}
                loading={loading}
                emptyTitle="No users"
                emptyMessage="Create user accounts and assign roles."
                emptyIcon="👤"
                onRetry={refresh}
                toolbar={
                    <div className="table-toolbar-inner">
                        <SearchBar value={query} onChange={setQuery} placeholder="Search users…" />
                        <button
                            className="btn btn-outline"
                            onClick={() => setMatrixOpen((v) => !v)}
                        >
                            <ShieldCheck size={16} /> {matrixOpen ? "Hide" : "Show"} permission matrix
                        </button>
                        <button
                            className="btn btn-primary"
                            onClick={() => {
                                setEditing(null);
                                setForm(EMPTY);
                                setOpen(true);
                            }}
                        >
                            <Plus size={16} /> Add User
                        </button>
                    </div>
                }
                rowActions={(row) => (
                    <>
                        <button
                            className="icon-btn"
                            title="Edit"
                            onClick={() => {
                                setEditing(row);
                                setForm({
                                    fullName: row.fullName,
                                    username: row.username,
                                    password: "",
                                    role: row.role,
                                    email: row.email || ""
                                });
                                setOpen(true);
                            }}
                        >
                            <Pencil size={15} />
                        </button>
                        {row.id !== me?.id && row.role !== "OWNER" && (
                            <button
                                className="btn btn-sm btn-outline"
                                onClick={() =>
                                    row.active
                                        ? setDeactivating(row)
                                        : toggleActive(row)
                                }
                            >
                                {row.active ? "Deactivate" : "Activate"}
                            </button>
                        )}
                    </>
                )}
            />

            {/* Credential change requests approval panel */}
            <div className="spacer" />
            <CredentialRequestsPanel onReviewed={refresh} />

            {/* Permission matrix */}
            {matrixOpen && (
                <div className="card matrix-card">
                    <header className="card-header">
                        <h3>
                            <ShieldCheck size={17} /> Role Permission Matrix
                        </h3>
                        <span className="muted small">
                            what each role can view or modify
                        </span>
                    </header>
                    <div className="table-scroll">
                        <table className="data-table matrix">
                            <thead>
                                <tr>
                                    <th>Feature</th>
                                    <th className="center">Owner</th>
                                    <th className="center">Cashier</th>
                                    <th className="center">Inventory Manager</th>
                                </tr>
                            </thead>
                            <tbody>
                                {PERMISSION_MATRIX.map((m) => (
                                    <tr key={m.feature}>
                                        <td><strong>{m.feature}</strong></td>
                                        <PermCell level={m.owner} />
                                        <PermCell level={m.cashier} />
                                        <PermCell level={m.inventory} />
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Quick role switcher for demonstration */}
            <div className="card">
                <header className="card-header">
                    <h3>Assign / change role</h3>
                </header>
                <div className="role-assigner">
                    {(rows || []).map((u) => (
                        <div key={u.id} className="role-assign-row">
                            <div>
                                <strong>{u.fullName}</strong>
                                <span className="muted small">@{u.username}</span>
                            </div>
                            <select
                                value={u.role}
                                onChange={(e) => changeRole(u, e.target.value)}
                                disabled={u.role === "OWNER" || u.id === me?.id}
                            >
                                {Object.values(ROLES).map((r) => (
                                    <option key={r} value={r}>
                                        {ROLE_LABELS[r]}
                                    </option>
                                ))}
                            </select>
                        </div>
                    ))}
                </div>
            </div>

            {/* Create / edit user */}
            <Modal
                open={open}
                onClose={() => setOpen(false)}
                title={editing ? `Edit — ${editing.fullName}` : "Add User Account"}
                subtitle="Assign one of the three roles"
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
                        Username *
                        <input
                            value={form.username}
                            onChange={(e) => setForm({ ...form, username: e.target.value })}
                            required
                            disabled={!!editing}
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
                        {editing ? "New password (leave blank to keep)" : "Password *"}
                        <input
                            type="password"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            required={!editing}
                        />
                    </label>
                    <label>
                        Role *
                        <select
                            value={form.role}
                            onChange={(e) => setForm({ ...form, role: e.target.value })}
                            required
                        >
                            {Object.values(ROLES).map((r) => (
                                <option key={r} value={r}>
                                    {ROLE_LABELS[r]}
                                </option>
                            ))}
                        </select>
                    </label>
                    <div className="modal-footer-inline">
                        <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
                            Cancel
                        </button>
                        <button className="btn btn-primary" disabled={saving}>
                            {saving ? "Saving…" : "Save user"}
                        </button>
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                open={!!deactivating}
                onClose={() => setDeactivating(null)}
                onConfirm={() => toggleActive(deactivating)}
                title="Deactivate user?"
                message={`${deactivating?.fullName} will no longer be able to sign in.`}
                confirmLabel="Deactivate"
                busy={busy}
            />
        </div>
    );
}

const PermCell = ({ level }) =>
    level === "manage" ? (
        <td className="center"><span className="perm manage">manage</span></td>
    ) : level === "view" ? (
        <td className="center"><span className="perm view">view</span></td>
    ) : (
        <td className="center"><span className="perm no">no access</span></td>
    );

export default UserManagement;
