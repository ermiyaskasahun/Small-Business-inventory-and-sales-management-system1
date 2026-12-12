import React from "react";

/**
 * Loading skeletons. <Skeleton rows={6} /> renders a table-shaped
 * block; <Skeleton card /> renders KPI-card shaped blocks.
 */
function Skeleton({ rows = 6, card = false, count = 5 }) {
    if (card) {
        return (
            <div className="skeleton-cards">
                {Array.from({ length: count }).map((_, i) => (
                    <div key={i} className="skeleton stat-card" />
                ))}
            </div>
        );
    }
    return (
        <div className="skeleton-table">
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="skeleton-row skeleton" />
            ))}
        </div>
    );
}

export default Skeleton;
