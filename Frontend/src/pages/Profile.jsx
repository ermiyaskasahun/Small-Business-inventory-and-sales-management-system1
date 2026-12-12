import React, { useState } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
import useAuth from "../hooks/useAuth";
import useApiData from "../hooks/useApiData";
import profileService from "../services/profileService";
import RoleBadge from "../components/RoleBadge";
import { useToast } from "../context/ToastContext";
import { ROLE_LABELS, ROUTE_ACCESS } from "../utils/permissions";
import { dateTime } from "../utils/format";

function Profile() {
    const { user, fullName, role, isAdmin, updateSession } = useAuth();
    const { toast } = useToast();
    const { data: profileData, refresh } = useApiData(() => profileService.getProfile());

    const liveUser = profileData?.data?.user || user;
    const myRequests = profileData?.data?.requests || [];

    const [currentPassword, setCurrentPassword] = useState("");
    const [newUsername, setNewUsername] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [reason, setReason] = useState("");
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState(null);

    const accessible = Object.entries(ROUTE_ACCESS)
        .filter(([, roles]) => roles.includes(role))
        .map(([key]) => key);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setNotice(null);

        if (!currentPassword) {
            return toast.warning("Enter your current password");
        }
        if (!newUsername.trim() && !newPassword) {
            return toast.warning("Enter a new username and/or a new password");
        }
        if (newPassword && newPassword !== confirmPassword) {
            return toast.error("New passwords do not match");
        }

        setBusy(true);
        try {
            const res = await profileService.submitCredentialChange({
                currentPassword,
                newUsername: newUsername.trim() || undefined,
                newPassword: newPassword || undefined,
                reason: reason.trim() || undefined
            });
            const payload = res.data;

            if (payload.status === "APPLIED") {
                updateSession(payload.user, payload.token);
                toast.success("Your credentials have been updated");
                setNotice({ type: "success", text: payload.message || "Credentials updated immediately." });
            } else {
                toast.success("Credential change request submitted for Owner approval");
                setNotice({
                    type: "info",
                    text: payload.message || "Request saved as Pending. Your current login remains active until Owner approval."
                });
            }

            setCurrentPassword("");
            setNewUsername("");
            setNewPassword("");
            setConfirmPassword("");
            setReason("");
            refresh();
        } catch (err) {
            toast.error(err.message, "Update failed");
            setNotice({ type: "error", text: err.message });
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="page" style={{ display: "grid", gap: "18px", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", alignItems: "start" }}>
            <div className="card profile-card">
                <div className="avatar">
                    {(liveUser?.fullName || fullName || "U")
                        .split(" ")
                        .map((w) => w[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                </div>
                <h2>{liveUser?.fullName || fullName}</h2>
                <p className="muted">@{liveUser?.username}</p>
                <RoleBadge role={role} />
                <dl className="profile-meta">
                    <div>
                        <dt>Username</dt>
                        <dd>@{liveUser?.username || "—"}</dd>
                    </div>
                    <div>
                        <dt>Role</dt>
                        <dd>{ROLE_LABELS[role]}</dd>
                    </div>
                    <div>
                        <dt>Member since</dt>
                        <dd>{liveUser?.createdAt ? new Date(liveUser.createdAt).toLocaleDateString() : "—"}</dd>
                    </div>
                </dl>
                <h4>Module access</h4>
                <ul className="access-list">
                    {accessible.map((a) => (
                        <li key={a}>{a.replace(/-/g, " ")}</li>
                    ))}
                </ul>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                <div className="card">
                    <header className="card-header">
                        <h3 style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <KeyRound size={17} /> Account &amp; Login Credentials
                        </h3>
                    </header>
                    <div style={{ padding: "16px" }}>
                        <p className="muted" style={{ marginTop: 0 }}>
                            {isAdmin
                                ? "As Owner, updates to your username or password take effect immediately."
                                : "Submit a request to change your username and/or password. Requests remain Pending until approved by the Owner — your active login stays unchanged until then."}
                        </p>

                        {notice && (
                            <div
                                className={`alert ${notice.type === "error" ? "alert-error" : "alert-success"}`}
                                style={{ marginBottom: "14px" }}
                            >
                                {notice.text}
                            </div>
                        )}

                        <form className="form" onSubmit={handleSubmit}>
                            <label>
                                Current Password *
                                <input
                                    type="password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    placeholder="Verify current password"
                                    autoComplete="current-password"
                                    required
                                />
                            </label>
                            <label>
                                New Username (optional)
                                <input
                                    type="text"
                                    value={newUsername}
                                    onChange={(e) => setNewUsername(e.target.value)}
                                    placeholder={`Current: ${liveUser?.username || ""}`}
                                    autoComplete="username"
                                />
                            </label>
                            <div className="form-row two">
                                <label>
                                    New Password (optional)
                                    <input
                                        type="password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="Min 6 characters"
                                        autoComplete="new-password"
                                    />
                                </label>
                                <label>
                                    Confirm New Password
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Re-enter new password"
                                        autoComplete="new-password"
                                    />
                                </label>
                            </div>
                            {!isAdmin && (
                                <label>
                                    Reason for change (optional)
                                    <input
                                        type="text"
                                        value={reason}
                                        onChange={(e) => setReason(e.target.value)}
                                        placeholder="e.g. Updating personal login credentials"
                                    />
                                </label>
                            )}
                            <button className="btn btn-primary" type="submit" disabled={busy}>
                                {busy
                                    ? "Submitting…"
                                    : isAdmin
                                    ? "Update Credentials Immediately"
                                    : "Submit Change Request"}
                            </button>
                        </form>
                    </div>
                </div>

                {!isAdmin && (
                    <div className="card">
                        <header className="card-header">
                            <h3 style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <ShieldCheck size={17} /> My Credential Change Requests
                            </h3>
                        </header>
                        {myRequests.length === 0 ? (
                            <p className="muted pad">You have not submitted any credential change requests yet.</p>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "12px 16px 16px" }}>
                                {myRequests.map((r) => (
                                    <div
                                        key={r.id}
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            gap: "10px",
                                            padding: "10px 12px",
                                            border: "1px solid var(--border)",
                                            borderRadius: "8px"
                                        }}
                                    >
                                        <div>
                                            <div style={{ fontSize: "13px", fontWeight: 600 }}>
                                                {r.requestedUsername ? `Username → @${r.requestedUsername}` : "Username unchanged"}
                                                {r.hasPasswordChange ? " · Password update" : ""}
                                            </div>
                                            <div className="muted small">
                                                Submitted {dateTime(r.requestedAt)}
                                                {r.reviewNote ? ` · Note: ${r.reviewNote}` : ""}
                                            </div>
                                        </div>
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
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Profile;
