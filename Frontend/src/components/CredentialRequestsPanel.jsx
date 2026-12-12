import React, { useState } from "react";
import { KeyRound, CheckCircle2, XCircle, Clock } from "lucide-react";
import useApiData from "../hooks/useApiData";
import profileService from "../services/profileService";
import RoleBadge from "./RoleBadge";
import Skeleton from "./Skeleton";
import { useToast } from "../context/ToastContext";
import { dateTime } from "../utils/format";

/**
 * Owner notification & approval panel for user credential change requests.
 */
function CredentialRequestsPanel({ onReviewed, compact = false }) {
    const { toast } = useToast();
    const { data, loading, refresh } = useApiData(() => profileService.getCredentialRequests());
    const [busyId, setBusyId] = useState(null);
    const [filter, setFilter] = useState("PENDING");

    const allRequests = data?.data || [];
    const pendingCount = allRequests.filter((r) => r.status === "PENDING").length;
    const visible = filter === "ALL"
        ? allRequests
        : allRequests.filter((r) => r.status === "PENDING");
    const list = compact ? visible.slice(0, 5) : visible;

    const handleAction = async (req, action) => {
        setBusyId(req.id);
        try {
            if (action === "approve") {
                await profileService.approveRequest(req.id);
                toast.success(`Approved credential change for ${req.userFullName}`);
            } else {
                await profileService.rejectRequest(req.id);
                toast.info(`Rejected credential change for ${req.userFullName}`);
            }
            refresh();
            onReviewed?.();
        } catch (err) {
            toast.error(err.message, "Review failed");
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div className="card">
            <header className="card-header">
                <h3 style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <KeyRound size={17} />
                    Credential Change Requests
                    {pendingCount > 0 && (
                        <span className="stock-badge stock-LOW">{pendingCount} pending</span>
                    )}
                </h3>
                <div style={{ display: "flex", gap: "6px" }}>
                    <button
                        type="button"
                        className={`btn btn-sm ${filter === "PENDING" ? "btn-primary" : "btn-outline"}`}
                        onClick={() => setFilter("PENDING")}
                    >
                        Pending ({pendingCount})
                    </button>
                    <button
                        type="button"
                        className={`btn btn-sm ${filter === "ALL" ? "btn-primary" : "btn-outline"}`}
                        onClick={() => setFilter("ALL")}
                    >
                        All ({allRequests.length})
                    </button>
                </div>
            </header>

            {loading ? (
                <Skeleton rows={3} />
            ) : list.length === 0 ? (
                <p className="muted pad">
                    {filter === "PENDING"
                        ? "No pending credential change requests."
                        : "No credential change requests recorded yet."}
                </p>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", padding: "12px 16px 16px" }}>
                    {list.map((r) => (
                        <div
                            key={r.id}
                            style={{
                                display: "flex",
                                flexWrap: "wrap",
                                justifyContent: "space-between",
                                alignItems: "center",
                                gap: "12px",
                                padding: "12px 14px",
                                border: "1px solid var(--border)",
                                borderRadius: "10px",
                                background: r.status === "PENDING" ? "var(--bg-elevated)" : "transparent"
                            }}
                        >
                            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                                    <strong>{r.userFullName}</strong>
                                    <span className="muted small">@{r.currentUsername}</span>
                                    {r.userRole && <RoleBadge role={r.userRole} />}
                                    <span
                                        className={`stock-badge ${
                                            r.status === "APPROVED"
                                                ? "stock-OK"
                                                : r.status === "REJECTED"
                                                ? "stock-OUT"
                                                : "stock-LOW"
                                        }`}
                                    >
                                        {r.status}
                                    </span>
                                </div>
                                <div className="muted small">
                                    {r.requestedUsername && (
                                        <span>
                                            New username: <strong>@{r.requestedUsername}</strong>
                                            {r.hasPasswordChange ? " · " : ""}
                                        </span>
                                    )}
                                    {r.hasPasswordChange && <span>Password change requested</span>}
                                    {r.reason && <span> · Reason: “{r.reason}”</span>}
                                </div>
                                <div className="muted small" style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                                    <Clock size={12} /> Requested {dateTime(r.requestedAt)}
                                    {r.reviewedAt && ` · Reviewed ${dateTime(r.reviewedAt)}`}
                                </div>
                            </div>

                            {r.status === "PENDING" && (
                                <div style={{ display: "flex", gap: "8px" }}>
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-primary"
                                        disabled={busyId === r.id}
                                        onClick={() => handleAction(r, "approve")}
                                    >
                                        <CheckCircle2 size={14} /> Approve
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline"
                                        disabled={busyId === r.id}
                                        onClick={() => handleAction(r, "reject")}
                                    >
                                        <XCircle size={14} /> Reject
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default CredentialRequestsPanel;
