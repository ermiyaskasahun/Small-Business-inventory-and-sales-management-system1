import React from "react";
import { ROLE_LABELS, ROLE_COLORS } from "../utils/permissions";

/**
 * Small colored badge showing the current user's role.
 */
function RoleBadge({ role }) {
    if (!role) return null;
    return (
        <span className={`role-badge role-${ROLE_COLORS[role] || "neutral"}`}>
            {ROLE_LABELS[role] || role}
        </span>
    );
}

export default RoleBadge;
