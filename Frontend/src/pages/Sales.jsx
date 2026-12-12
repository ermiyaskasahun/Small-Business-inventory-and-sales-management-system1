import React, { useEffect, useMemo, useRef, useState } from "react";
import { ScanBarcode, Trash2, Plus, Minus, ShoppingCart, CreditCard, UserPlus } from "lucide-react";
import useApiData from "../hooks/useApiData";
import productService from "../services/productService";
import saleService from "../services/saleService";
import customerService from "../services/customerService";
import ReceiptModal from "../components/ReceiptModal";
import { useToast } from "../context/ToastContext";
import useAuth from "../hooks/useAuth";
import { money, paymentMethodLabel } from "../utils/format";

const PAYMENT_METHODS = ["CASH", "MOBILE_MONEY", "BANK_TRANSFER", "CARD", "CREDIT"];

/**
 * Point of Sale. Left: product search / barcode quick-add.
 * Right: active cart with quantity controls, discount and checkout.
 */
function Sales() {
    const { user, fullName } = useAuth();
    const { toast } = useToast();

    const { data: productsData, loading } = useApiData(() => productService.getAll());
    const { data: customersData } = useApiData(() => customerService.getAll());
    const products = productsData?.data || [];
    const customers = customersData?.data || [];

    const [query, setQuery] = useState("");
    const [cart, setCart] = useState([]); // [{ productId, name, sellingPrice, quantity, stock, unit }]
    const [customerId, setCustomerId] = useState("");
    const [discount, setDiscount] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("CASH");
    const [amountTendered, setAmountTendered] = useState("");
    const [paymentPhone, setPaymentPhone] = useState("");
    const [paymentReference, setPaymentReference] = useState("");
    const [paymentNotes, setPaymentNotes] = useState("");
    const [busy, setBusy] = useState(false);
    const [completedSale, setCompletedSale] = useState(null);
    const barcodeRef = useRef(null);

    useEffect(() => {
        if (!customerId && customers.length > 0) {
            setCustomerId(String(customers[0].id));
        }
    }, [customers, customerId]);

    useEffect(() => {
        // Focus barcode input for scanner-first workflow
        barcodeRef.current?.focus();
    }, []);

    const results = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return products.slice(0, 8);
        return products
            .filter(
                (p) =>
                    p.name.toLowerCase().includes(q) ||
                    (p.sku || "").toLowerCase().includes(q) ||
                    (p.barcode || "").includes(q)
            )
            .slice(0, 8);
    }, [products, query]);

    const addToCart = (p) => {
        setCart((c) => {
            const existing = c.find((l) => l.productId === p.id);
            if (existing) {
                if (existing.quantity >= p.quantity) {
                    toast.warning(`Only ${p.quantity} in stock for ${p.name}`);
                    return c;
                }
                return c.map((l) =>
                    l.productId === p.id ? { ...l, quantity: l.quantity + 1 } : l
                );
            }
            if (p.quantity <= 0) {
                toast.warning(`${p.name} is out of stock`);
                return c;
            }
            return [
                ...c,
                {
                    productId: p.id,
                    name: p.name,
                    sellingPrice: p.sellingPrice,
                    quantity: 1,
                    stock: p.quantity,
                    unit: p.unit || "pcs"
                }
            ];
        });
    };

    const barcodeScan = async (code) => {
        if (!code) return;
        try {
            const res = await productService.findByBarcode(code);
            addToCart(res.data);
            toast.success(`${res.data.name} added`, "Scanned");
        } catch (e) {
            toast.error(e.message, "Barcode lookup");
        }
        setQuery("");
    };

    const setQty = (productId, qty) => {
        if (qty <= 0) {
            setCart((c) => c.filter((l) => l.productId !== productId));
            return;
        }
        setCart((c) =>
            c.map((l) => {
                if (l.productId !== productId) return l;
                if (qty > l.stock) {
                    toast.warning(`Only ${l.stock} in stock for ${l.name}`);
                    return l;
                }
                return { ...l, quantity: qty };
            })
        );
    };

    const subtotal = +cart.reduce((s, l) => s + l.sellingPrice * l.quantity, 0).toFixed(2);
    const discountVal = Math.min(Number(discount) || 0, subtotal);
    const total = +(subtotal - discountVal).toFixed(2);
    const tenderedNum = amountTendered !== "" ? Number(amountTendered) : null;
    const changeDue =
        paymentMethod === "CASH" && tenderedNum !== null && Number.isFinite(tenderedNum)
            ? +(tenderedNum - total).toFixed(2)
            : 0;

    const resetPaymentDetails = () => {
        setAmountTendered("");
        setPaymentPhone("");
        setPaymentReference("");
        setPaymentNotes("");
    };

    const checkout = async () => {
        if (!cart.length) return toast.warning("Cart is empty");
        if (paymentMethod === "CASH" && tenderedNum !== null && tenderedNum < total) {
            return toast.warning(`Amount tendered must be at least ${money(total)}`);
        }
        if (paymentMethod === "MOBILE_MONEY" && !paymentPhone.trim() && !paymentReference.trim()) {
            return toast.warning("Enter customer phone number or Telebirr/Mobile Money reference");
        }
        if (paymentMethod === "BANK_TRANSFER" && !paymentReference.trim()) {
            return toast.warning("Enter bank transfer reference number");
        }

        setBusy(true);
        try {
            const payload = {
                customerId: customerId ? Number(customerId) : null,
                discount: discountVal,
                paymentMethod,
                cashierId: user?.id,
                cashierName: fullName,
                items: cart.map((l) => ({ productId: l.productId, quantity: l.quantity }))
            };
            if (paymentMethod === "CASH" && tenderedNum !== null && Number.isFinite(tenderedNum)) {
                payload.amountTendered = tenderedNum;
                payload.changeAmount = Math.max(0, changeDue);
            }
            if (paymentPhone.trim()) payload.paymentPhone = paymentPhone.trim();
            if (paymentReference.trim()) payload.paymentReference = paymentReference.trim();
            if (paymentNotes.trim()) payload.paymentNotes = paymentNotes.trim();

            const res = await saleService.create(payload);
            setCompletedSale(res.data);
            setCart([]);
            setDiscount("");
            setPaymentMethod("CASH");
            resetPaymentDetails();
            toast.success(`Sale ${res.data.receiptNumber} completed`, "Checkout");
            barcodeRef.current?.focus();
        } catch (e) {
            toast.error(e.message, "Checkout failed");
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="page pos-page">
            <div className="pos-grid">
                {/* LEFT — search & product grid */}
                <section className="pos-left card stagger-item stagger-1">
                    <div className="pos-search">
                        <div className="search-bar">
                            <ScanBarcode size={16} className="search-icon" />
                            <input
                                ref={barcodeRef}
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") barcodeScan(query);
                                }}
                                placeholder="Scan barcode / type SKU or name, then Enter…"
                                aria-label="Barcode or product search"
                            />
                        </div>
                        <select
                            value={customerId}
                            onChange={(e) => setCustomerId(e.target.value)}
                            aria-label="Customer"
                        >
                            {customers.length === 0 && <option value="">Walk-in Customer</option>}
                            {customers.map((c) => (
                                <option key={c.id} value={String(c.id)}>
                                    {c.fullName}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="pos-results">
                        {loading ? (
                            <p className="muted pad">Loading products…</p>
                        ) : results.length === 0 ? (
                            <p className="muted pad">No product matches “{query}”.</p>
                        ) : (
                            results.map((p) => (
                                <button
                                    key={p.id}
                                    className={`pos-product${p.quantity <= 0 ? " disabled" : ""}`}
                                    onClick={() => addToCart(p)}
                                    disabled={p.quantity <= 0}
                                >
                                    <strong>{p.name}</strong>
                                    <span className="muted small">
                                        {p.sku || "—"} · stock {p.quantity} {p.unit || "pcs"}
                                    </span>
                                    <b>{money(p.sellingPrice)}</b>
                                </button>
                            ))
                        )}
                    </div>
                </section>

                {/* RIGHT — active cart */}
                <section className="pos-right card stagger-item stagger-2">
                    <header className="card-header">
                        <h3>
                            <ShoppingCart size={17} /> Current Sale
                        </h3>
                        {cart.length > 0 && (
                            <button className="btn btn-sm btn-ghost" onClick={() => setCart([])}>
                                Clear
                            </button>
                        )}
                    </header>

                    {cart.length === 0 ? (
                        <div className="pos-cart-empty">
                            <ScanBarcode size={40} />
                            <p>Scan a barcode or tap a product to start the sale.</p>
                        </div>
                    ) : (
                        <ul className="pos-cart">
                            {cart.map((l) => (
                                <li key={l.productId}>
                                    <div className="pc-info">
                                        <strong>{l.name}</strong>
                                        <span className="muted small">
                                            {money(l.sellingPrice)} / {l.unit || "pcs"}
                                        </span>
                                    </div>
                                    <div className="pc-controls">
                                        <button className="qty-btn" onClick={() => setQty(l.productId, l.quantity - 1)} aria-label="Decrease">
                                            <Minus size={13} />
                                        </button>
                                        <input
                                            type="number"
                                            min="1"
                                            value={l.quantity}
                                            onChange={(e) => setQty(l.productId, Number(e.target.value) || 1)}
                                        />
                                        <button
                                            className="qty-btn"
                                            onClick={() => setQty(l.productId, l.quantity + 1)}
                                            disabled={l.quantity >= l.stock}
                                            aria-label="Increase"
                                        >
                                            <Plus size={13} />
                                        </button>
                                    </div>
                                    <div className="pc-line-total">
                                        {money(l.sellingPrice * l.quantity)}
                                    </div>
                                    <button
                                        className="icon-btn danger"
                                        onClick={() => setQty(l.productId, 0)}
                                        aria-label="Remove line"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}

                    <div className="pos-summary">
                        <div className="pos-row">
                            <span>Subtotal</span>
                            <b>{money(subtotal)}</b>
                        </div>
                        <div className="pos-row">
                            <span>Discount</span>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="0.00"
                                value={discount}
                                onChange={(e) => setDiscount(e.target.value)}
                            />
                        </div>
                        <div className="pos-row total">
                            <span>TOTAL</span>
                            <b>{money(total)}</b>
                        </div>

                        <div className="pos-paymethods">
                            {PAYMENT_METHODS.map((m) => (
                                <button
                                    key={m}
                                    type="button"
                                    className={`pm-btn${paymentMethod === m ? " active" : ""}`}
                                    onClick={() => {
                                        setPaymentMethod(m);
                                        resetPaymentDetails();
                                    }}
                                >
                                    {m === "CREDIT" && <CreditCard size={13} />}
                                    {paymentMethodLabel(m)}
                                </button>
                            ))}
                        </div>

                        {/* Payment method specific transaction details */}
                        <div className="pos-payment-details" style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "8px", padding: "10px 12px", borderRadius: "10px", background: "var(--bg-elevated)", border: "1px solid var(--border)" }}>
                            {paymentMethod === "CASH" && (
                                <>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                                        <label htmlFor="pos-tendered" style={{ fontSize: "12.5px", fontWeight: 600 }}>Amount Tendered</label>
                                        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                                            <input
                                                id="pos-tendered"
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                placeholder={total.toFixed(2)}
                                                value={amountTendered}
                                                onChange={(e) => setAmountTendered(e.target.value)}
                                                style={{ width: "120px" }}
                                            />
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline"
                                                onClick={() => setAmountTendered(total.toFixed(2))}
                                            >
                                                Exact
                                            </button>
                                        </div>
                                    </div>
                                    {tenderedNum !== null && Number.isFinite(tenderedNum) && (
                                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                                            <span>{changeDue < 0 ? "Remaining due" : "Change due"}</span>
                                            <strong className={changeDue < 0 ? "neg" : "pos"}>
                                                {money(Math.abs(changeDue))}
                                            </strong>
                                        </div>
                                    )}
                                </>
                            )}

                            {paymentMethod === "MOBILE_MONEY" && (
                                <>
                                    <label style={{ fontSize: "12px", fontWeight: 600 }}>
                                        Customer Phone (Telebirr / Mobile Money)
                                        <input
                                            type="tel"
                                            value={paymentPhone}
                                            onChange={(e) => setPaymentPhone(e.target.value)}
                                            placeholder="e.g. +251 9xx xxx xxx"
                                        />
                                    </label>
                                    <label style={{ fontSize: "12px", fontWeight: 600 }}>
                                        Transaction Reference / ID
                                        <input
                                            type="text"
                                            value={paymentReference}
                                            onChange={(e) => setPaymentReference(e.target.value)}
                                            placeholder="e.g. TXN-984312"
                                        />
                                    </label>
                                </>
                            )}

                            {paymentMethod === "BANK_TRANSFER" && (
                                <>
                                    <label style={{ fontSize: "12px", fontWeight: 600 }}>
                                        Bank / Account Name
                                        <input
                                            type="text"
                                            value={paymentNotes}
                                            onChange={(e) => setPaymentNotes(e.target.value)}
                                            placeholder="e.g. CBE / Awash / Abyssinia"
                                        />
                                    </label>
                                    <label style={{ fontSize: "12px", fontWeight: 600 }}>
                                        Transfer Reference *
                                        <input
                                            type="text"
                                            value={paymentReference}
                                            onChange={(e) => setPaymentReference(e.target.value)}
                                            placeholder="e.g. FT26120987"
                                        />
                                    </label>
                                </>
                            )}

                            {paymentMethod === "CARD" && (
                                <label style={{ fontSize: "12px", fontWeight: 600 }}>
                                    Card Reference / Approval Code
                                    <input
                                        type="text"
                                        value={paymentReference}
                                        onChange={(e) => setPaymentReference(e.target.value)}
                                        placeholder="Last 4 digits or POS auth code"
                                    />
                                </label>
                            )}

                            {paymentMethod === "CREDIT" && (
                                <label style={{ fontSize: "12px", fontWeight: 600 }}>
                                    Credit Notes / Repayment Terms
                                    <input
                                        type="text"
                                        value={paymentNotes}
                                        onChange={(e) => setPaymentNotes(e.target.value)}
                                        placeholder="e.g. Due in 14 days"
                                    />
                                </label>
                            )}
                        </div>

                        <button
                            className="btn btn-primary btn-block btn-lg"
                            onClick={checkout}
                            disabled={busy || !cart.length}
                        >
                            {busy ? "Processing…" : `Checkout — ${money(total)}`}
                        </button>
                    </div>
                </section>
            </div>

            <ReceiptModal
                open={!!completedSale}
                onClose={() => setCompletedSale(null)}
                sale={completedSale}
            />
        </div>
    );
}

export default Sales;
