import React, { useRef } from "react";
import Modal from "./Modal";
import { money, dateTime, paymentMethodLabel } from "../utils/format";

/**
 * Printable receipt view for a completed sale (POS checkout).
 * Window.print() with print CSS prints only the receipt area.
 */
function ReceiptModal({ open, onClose, sale }) {
    const printRef = useRef(null);

    const handlePrint = () => {
        const w = window.open("", "_blank", "width=420,height=640");
        w.document.write(`
            <html>
            <head><title>Receipt ${sale.receiptNumber}</title>
            <style>
                body { font-family: "Courier New", monospace; padding: 16px; font-size: 13px; }
                h2, h4 { margin: 4px 0; text-align: center; }
                hr { border: none; border-top: 1px dashed #000; margin: 10px 0; }
                table { width: 100%; border-collapse: collapse; }
                th, td { text-align: left; padding: 2px 4px; }
                td.r, th.r { text-align: right; }
                .totals td { padding: 3px 4px; }
            </style></head>
            <body>${printRef.current?.innerHTML || ""}</body>
            </html>
        `);
        w.document.close();
        w.focus();
        setTimeout(() => w.print(), 300);
    };

    if (!sale) return null;

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Receipt"
            subtitle={`${sale.receiptNumber} · ${dateTime(sale.saleDate)}`}
            size="sm"
            footer={
                <>
                    <button className="btn btn-ghost" onClick={onClose}>
                        Close
                    </button>
                    <button className="btn btn-primary" onClick={handlePrint}>
                        🖨 Print Receipt
                    </button>
                </>
            }
        >
            <div className="receipt" ref={printRef}>
                <div className="receipt-head">
                    <h2>SBISMS</h2>
                    <p> — Retail & Wholesale</p>
                    <p className="muted">Mogadishu, Somalia</p>
                    <hr />
                    <div className="receipt-meta">
                        <span>Receipt: <strong>{sale.receiptNumber}</strong></span>
                        <span>Date: {dateTime(sale.saleDate)}</span>
                        <span>Cashier: {sale.cashierName || sale.cashier?.fullName || "—"}</span>
                        <span>Customer: {sale.customerName || sale.customer?.fullName || "Walk-in Customer"}</span>
                        <span>Payment: <strong>{paymentMethodLabel(sale.paymentMethod)}</strong></span>
                        {sale.amountTendered != null && (
                            <span>Tendered: {money(sale.amountTendered)} · Change: {money(sale.changeAmount ?? 0)}</span>
                        )}
                        {sale.paymentPhone && (
                            <span>Phone: {sale.paymentPhone}</span>
                        )}
                        {sale.paymentReference && (
                            <span>Ref: {sale.paymentReference}</span>
                        )}
                        {sale.paymentNotes && (
                            <span>Details: {sale.paymentNotes}</span>
                        )}
                    </div>
                </div>

                <table className="receipt-items">
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th className="r">Qty</th>
                            <th className="r">Price</th>
                            <th className="r">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(sale.items || []).map((i, idx) => {
                            const unit = i.unit || i.product?.unit || "pcs";
                            return (
                                <tr key={i.id || i.productId || idx}>
                                    <td>{i.name || i.product?.name || "Item"}</td>
                                    <td className="r">{i.quantity} {unit}</td>
                                    <td className="r">{money(i.unitPrice)}</td>
                                    <td className="r">{money(i.subtotal)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>

                <table className="receipt-totals">
                    <tbody>
                        <tr>
                            <td>Subtotal</td>
                            <td className="r">{money(sale.totalAmount)}</td>
                        </tr>
                        {sale.discount > 0 && (
                            <tr>
                                <td>Discount</td>
                                <td className="r">-{money(sale.discount)}</td>
                            </tr>
                        )}
                        <tr className="grand-total">
                            <td>TOTAL</td>
                            <td className="r">{money(sale.finalAmount)}</td>
                        </tr>
                    </tbody>
                </table>

                <p className="receipt-thanks">Thank you for shopping with us!</p>
                <p className="muted small">Powered by SBISMS</p>
            </div>
        </Modal>
    );
}

export default ReceiptModal;
