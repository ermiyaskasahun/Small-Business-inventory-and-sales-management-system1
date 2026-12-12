const CURRENCY_KEY = "sbisms_currency";

export const PRESET_UNITS = ["pcs", "kg", "g", "L", "mL", "box", "pack"];

export const CURRENCY_OPTIONS = [
    { value: "$", label: "$ — US Dollar (USD)" },
    { value: "Br", label: "Br — Ethiopian Birr (ETB)" },
    { value: "ETB", label: "ETB — Ethiopian Birr" },
    { value: "€", label: "€ — Euro (EUR)" },
    { value: "£", label: "£ — British Pound (GBP)" },
    { value: "Sh", label: "Sh — Shilling" }
];

export const PAYMENT_METHOD_LABELS = {
    CASH: "Cash",
    MOBILE_MONEY: "Mobile Money / Telebirr",
    BANK_TRANSFER: "Bank Transfer",
    CARD: "Card",
    CREDIT: "Credit",
    MPESA: "Mobile Money"
};

export function paymentMethodLabel(method) {
    if (!method) return "—";
    return PAYMENT_METHOD_LABELS[method] || method.replace(/_/g, " ");
}

export function getCurrency() {
    if (typeof window === "undefined") return "$";
    return localStorage.getItem(CURRENCY_KEY) || "$";
}

export function setCurrency(symbol) {
    if (typeof window === "undefined") return;
    localStorage.setItem(CURRENCY_KEY, symbol || "$");
    window.dispatchEvent(new CustomEvent("sbisms:currency", { detail: symbol }));
}

export function formatQty(quantity, unit) {
    const q = quantity ?? 0;
    const u = unit && String(unit).trim() ? String(unit).trim() : "pcs";
    return `${q} ${u}`;
}

export function money(value, currency = getCurrency()) {
    const n = Number(value) || 0;
    const formatted = n.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
    const space = currency === "Br" || currency === "ETB" || currency === "Sh" ? " " : "";
    return `${currency}${space}${formatted}`;
}

export function dateTime(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
    });
}

export function dateOnly(iso) {
    if (!iso) return "—";
    return new Date(iso).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "2-digit"
    });
}

export function timeOnly(iso) {
    if (!iso) return "—";
    return new Date(iso).toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit"
    });
}

export function todayStr() {
    return new Date().toISOString().slice(0, 10);
}

export function daysFromNowStr(n) {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
}
