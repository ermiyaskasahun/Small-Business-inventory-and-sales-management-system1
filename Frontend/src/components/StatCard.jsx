import React from "react";
import Tilt3D from "./Tilt3D";

/**
 * Dashboard KPI card with subtle 3D pointer tilt and depth elevation.
 * tone: "primary" | "success" | "warning" | "danger" | "neutral"
 */
function StatCard({ icon, label, value, sub, tone = "primary", onClick, className = "" }) {
    const Tag = onClick ? "button" : "div";
    return (
        <Tilt3D
            as={Tag}
            maxTilt={6}
            scale={1.02}
            className={`stat-card stat-${tone}${onClick ? " clickable" : ""}${className ? ` ${className}` : ""}`}
            onClick={onClick}
            type={onClick ? "button" : undefined}
        >
            <div className="stat-icon">{icon}</div>
            <div className="stat-body">
                <span className="stat-label">{label}</span>
                <span className="stat-value">{value}</span>
                {sub && <span className="stat-sub">{sub}</span>}
            </div>
        </Tilt3D>
    );
}

export default StatCard;
