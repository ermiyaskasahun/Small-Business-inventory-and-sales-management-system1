import React from "react";

/**
 * Stock status chip: OK / LOW / OUT
 */
function StockBadge({ status }) {
    return <span className={`stock-badge stock-${status}`}>{status}</span>;
}

export default StockBadge;
