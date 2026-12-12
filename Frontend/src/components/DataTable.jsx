import React, { useMemo, useState } from "react";
import EmptyState from "./EmptyState";
import Skeleton from "./Skeleton";

/**
 * Standard table used on every list page.
 *
 * columns: [{ key, label, render(row), align, width, sortable }]
 * toolbar: rendered above the table (search + filters + actions)
 * rowActions: (row) => ReactNode placed in trailing "actions" column
 */
function DataTable({
    columns,
    rows,
    loading,
    error,
    emptyTitle = "Nothing here yet",
    emptyMessage,
    emptyIcon,
    toolbar,
    rowKey = (r) => r.id,
    rowActions,
    pageSize = 10,
    onRetry
}) {
    const [sortKey, setSortKey] = useState(null);
    const [sortDir, setSortDir] = useState("asc");
    const [page, setPage] = useState(1);

    const actionsCol = rowActions ? [...columns, { key: "__actions", label: "", align: "right" }] : columns;

    const sorted = useMemo(() => {
        if (!sortKey) return rows || [];
        const col = columns.find((c) => c.key === sortKey);
        const dir = sortDir === "asc" ? 1 : -1;
        return [...(rows || [])].sort((a, b) => {
            const av = col?.sortValue ? col.sortValue(a) : a[sortKey];
            const bv = col?.sortValue ? col.sortValue(b) : b[sortKey];
            if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
            return String(av ?? "").localeCompare(String(bv ?? "")) * dir;
        });
    }, [rows, sortKey, sortDir, columns]);

    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const paged = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

    const toggleSort = (key) => {
        if (sortKey === key) {
            setSortDir((d) => (d === "asc" ? "desc" : "asc"));
        } else {
            setSortKey(key);
            setSortDir("asc");
        }
    };

    return (
        <div className="card data-table-card">
            {toolbar && <div className="table-toolbar">{toolbar}</div>}

            {error ? (
                <div className="error-state">
                    <p>⚠️ {error}</p>
                    {onRetry && (
                        <button className="btn btn-outline" onClick={onRetry}>
                            Retry
                        </button>
                    )}
                </div>
            ) : loading ? (
                <Skeleton rows={pageSize > 5 ? 6 : pageSize} />
            ) : !sorted.length ? (
                <EmptyState icon={emptyIcon} title={emptyTitle} message={emptyMessage} />
            ) : (
                <div className="table-scroll">
                    <table className="data-table">
                        <thead>
                            <tr>
                                {actionsCol.map((c) => (
                                    <th
                                        key={c.key}
                                        style={{ width: c.width, textAlign: c.align || "left" }}
                                        className={c.sortable !== false && c.key !== "__actions" ? "sortable" : ""}
                                        onClick={
                                            c.key !== "__actions" && c.sortable !== false
                                                ? () => toggleSort(c.key)
                                                : undefined
                                        }
                                    >
                                        {c.label}
                                        {sortKey === c.key && (
                                            <span className="sort-ind">
                                                {sortDir === "asc" ? " ▲" : " ▼"}
                                            </span>
                                        )}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {paged.map((row) => (
                                <tr key={rowKey(row)}>
                                    {actionsCol.map((c) =>
                                        c.key === "__actions" ? (
                                            <td key="actions" className="row-actions">
                                                {rowActions(row)}
                                            </td>
                                        ) : (
                                            <td key={c.key} style={{ textAlign: c.align || "left" }}>
                                                {c.render ? c.render(row) : row[c.key] ?? "—"}
                                            </td>
                                        )
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {!loading && !error && sorted.length > pageSize && (
                <div className="table-pagination">
                    <span>
                        {paged.length} of {sorted.length} rows
                    </span>
                    <div className="pagination-btns">
                        <button
                            className="btn btn-sm btn-ghost"
                            disabled={safePage <= 1}
                            onClick={() => setPage(safePage - 1)}
                        >
                            ‹ Prev
                        </button>
                        <span className="page-indicator">
                            {safePage} / {totalPages}
                        </span>
                        <button
                            className="btn btn-sm btn-ghost"
                            disabled={safePage >= totalPages}
                            onClick={() => setPage(safePage + 1)}
                        >
                            Next ›
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DataTable;
