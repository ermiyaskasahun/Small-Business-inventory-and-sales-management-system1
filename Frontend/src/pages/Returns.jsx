import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import useApiData from "../hooks/useApiData";
import saleService from "../services/saleService";
import returnService from "../services/returnService";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import { useToast } from "../context/ToastContext";
import useAuth from "../hooks/useAuth";
import { money, dateTime } from "../utils/format";

const RETURN_REASONS = ["Defective product", "Wrong item purchased", "Customer changed mind", "Damaged packaging", "Other"];

/**
 * Sales Returns: look up a sale by receipt number, choose items and
 * quantities (full or partial), then process the return.
 */
function Returns() {
    const { user } = useAuth();
    const { toast } = useToast();

    const { data, loading, refresh } = useApiData(() => returnService.getAll());

    const [lookup, setLookup] = useState("");
    const [found, setFound] = useState(null);
    const [searching, setSearching] = useState(false);
    const [returnQty, setReturnQty] = useState({});
    const [reason, setReason] = useState(RETURN_REASONS[0]);
    const [restock, setRestock] = useState(true);
    const [busy, setBusy] = useState(false);

    const rows = useMemo(() => data?.data || [], [data]);

    const doLookup = async (e) => {
        e.preventDefault();
        if (!lookup.trim()) return;
        setSearching(true);
        setFound(null);
        try {
            const res = await saleService.findByReceipt(lookup.trim());
            setFound(res.data);
            setReturnQty(
                Object.fromEntries(res.data.items.map((i) => [i.productId, ""]))
            );
        } catch (err) {
            toast.error(err.message, "Receipt lookup");
        } finally {
            setSearching(false);
        }
    };

    const refundTotal = found
        ? +found.items
              .reduce(
                  (t, i) => t + (Number(returnQty[i.productId]) || 0) * i.unitPrice,
                  0
              )
              .toFixed(2)
        : 0;

    const processReturn = async () => {
        const items = found.items
            .map((i) => ({
                productId: i.productId,
                quantity: Number(returnQty[i.productId]) || 0
            }))
            .filter((i) => i.quantity > 0);
        if (!items.length) return toast.warning("Select at least one item to return");

        setBusy(true);
        try {
            await returnService.create({
                saleId: found.id,
                items,
                reason,
                restock,
                processedBy: user?.id
            });
            toast.success(
                `Return processed — refund ${money(refundTotal)}`,
                `Sale ${found.receiptNumber}`
            );
            setFound(null);
            setLookup("");
            refresh();
        } catch (err) {
            toast.error(err.message, "Return failed");
        } finally {
            setBusy(false);
        }
    };

    const columns = [
        { key: "returnNumber", label: "Return", render: (r) => <code className="barcode">{r.returnNumber}</code> },
        { key: "returnDate", label: "Date", render: (r) => dateTime(r.returnDate || r.createdAt) },
        { key: "receiptNumber", label: "Original Receipt", render: (r) => <code className="barcode">{r.receiptNumber}</code> },
        { key: "customerName", label: "Customer" },
        {
            key: "items",
            label: "Returned Items",
            render: (r) =>
                r.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")
        },
        { key: "refundAmount", label: "Refund", align: "right", render: (r) => <strong>{money(r.refundAmount)}</strong> },
        { key: "reason", label: "Reason" },
        { key: "processedByName", label: "Processed By" }
    ];

    return (
        <div className="page">
            {/* Receipt lookup */}
            <div className="card lookup-card card-3d-hover stagger-item stagger-1">
                <h3>↩ Process a Sales Return</h3>
                <p className="muted">
                    Enter the receipt number to look up the original sale, then
                    choose full or partial quantities to return.
                </p>
                <form className="lookup-form" onSubmit={doLookup}>
                    <div className="search-bar">
                        <Search size={16} className="search-icon" />
                        <input
                            value={lookup}
                            onChange={(e) => setLookup(e.target.value)}
                            placeholder="e.g. RCP-1004"
                            aria-label="Receipt number"
                        />
                    </div>
                    <button className="btn btn-primary" disabled={searching}>
                        {searching ? "Searching…" : "Look up sale"}
                    </button>
                </form>
            </div>

            {/* Return processing modal */}
            <Modal
                open={!!found}
                onClose={() => setFound(null)}
                title={`Return — ${found?.receiptNumber}`}
                subtitle={found ? `${dateTime(found.saleDate)} · ${found.customerName}` : ""}
                size="lg"
                footer={
                    <>
                        <button className="btn btn-ghost" onClick={() => setFound(null)}>
                            Cancel
                        </button>
                        <button className="btn btn-primary" onClick={processReturn} disabled={busy}>
                            {busy ? "Processing…" : `Process return — refund ${money(refundTotal)}`}
                        </button>
                    </>
                }
            >
                {found && (
                    <div className="return-form">
                        <table className="data-table plain">
                            <thead>
                                <tr>
                                    <th>Item</th>
                                    <th className="r">Sold</th>
                                    <th className="r">Unit price</th>
                                    <th className="r">Return qty</th>
                                </tr>
                            </thead>
                            <tbody>
                                {found.items.map((i) => (
                                    <tr key={i.productId}>
                                        <td>{i.name}</td>
                                        <td className="r">{i.quantity}</td>
                                        <td className="r">{money(i.unitPrice)}</td>
                                        <td className="r">
                                            <input
                                                type="number"
                                                min="0"
                                                max={i.quantity}
                                                value={returnQty[i.productId]}
                                                onChange={(e) =>
                                                    setReturnQty((q) => ({
                                                        ...q,
                                                        [i.productId]: e.target.value
                                                    }))
                                                }
                                                style={{ width: 70, textAlign: "center" }}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div className="form-row two">
                            <label>
                                Reason
                                <select value={reason} onChange={(e) => setReason(e.target.value)}>
                                    {RETURN_REASONS.map((r) => (
                                        <option key={r}>{r}</option>
                                    ))}
                                </select>
                            </label>
                            <label className="toggle-label">
                                <input
                                    type="checkbox"
                                    checked={restock}
                                    onChange={(e) => setRestock(e.target.checked)}
                                />
                                Return items to stock
                            </label>
                        </div>

                        <div className="refund-summary">
                            <span>Total refund</span>
                            <strong>{money(refundTotal)}</strong>
                        </div>
                    </div>
                )}
            </Modal>

            <div className="spacer" />

            {/* Return history */}
            <DataTable
                columns={columns}
                rows={rows}
                loading={loading}
                emptyTitle="No returns processed"
                emptyMessage="Processed returns appear here with their refund amounts."
                emptyIcon="↩️"
                onRetry={refresh}
                toolbar={
                    <div className="table-toolbar-inner">
                        <h3 className="table-title">Return History</h3>
                    </div>
                }
            />
        </div>
    );
}

export default Returns;
