import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import RoleBadge from "../components/RoleBadge";
import { useToast } from "../context/ToastContext";
import { ROLE_LABELS, ROUTE_ACCESS } from "../utils/permissions";
import { CURRENCY_OPTIONS, getCurrency, setCurrency as saveCurrency } from "../utils/format";

function Settings() {
    const { role, fullName, isAdmin } = useAuth();
    const { toast } = useToast();
    const navigate = useNavigate();

    const [currency, setCurrency] = useState(() => getCurrency());
    const [lowStockAlerts, setLowStockAlerts] = useState(true);

    const accessible = Object.entries(ROUTE_ACCESS)
        .filter(([, roles]) => roles.includes(role))
        .map(([key]) => key);

    const handleSavePreferences = () => {
        if (isAdmin) {
            saveCurrency(currency);
        }
        toast.success("Preferences saved");
    };

    return (
        <div className="page settings-page">
            <div className="settings-grid">
                <div className="card card-3d-hover stagger-item stagger-1">
                    <header className="card-header">
                        <h3>Preferences</h3>
                    </header>
                    <div className="form">
                        {isAdmin && (
                            <label>
                                Currency symbol
                                <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                                    {CURRENCY_OPTIONS.map((c) => (
                                        <option key={c.value} value={c.value}>
                                            {c.label}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        )}
                        <label className="toggle-label">
                            <input
                                type="checkbox"
                                checked={lowStockAlerts}
                                onChange={(e) => setLowStockAlerts(e.target.checked)}
                            />
                            Show low-stock alert badge in header
                        </label>
                        <button className="btn btn-primary" onClick={handleSavePreferences}>
                            Save preferences
                        </button>
                    </div>
                </div>

                <div className="card card-3d-hover stagger-item stagger-2">
                    <header className="card-header">
                        <h3>Your access</h3>
                    </header>
                    <p>
                        Signed in as <strong>{fullName}</strong> — <RoleBadge role={role} />
                    </p>
                    <p className="muted">
                        As {ROLE_LABELS[role]} you can access:
                    </p>
                    <ul className="access-list">
                        {accessible.map((a) => (
                            <li key={a}>{a.replace(/-/g, " ")}</li>
                        ))}
                    </ul>
                </div>

                <div className="card card-3d-hover stagger-item stagger-3">
                    <header className="card-header">
                        <h3>Account &amp; Credentials</h3>
                    </header>
                    <p className="muted">
                        Manage your profile details or submit a username/password update.
                    </p>
                    <button className="btn btn-outline" onClick={() => navigate("/profile")}>
                        Open Profile &amp; Account Settings
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Settings;
