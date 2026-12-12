
// ==============================
// CURRENCY FORMATTING
// ==============================

import { DEFAULT_CURRENCY } from "./constants";

// Format a number as Ethiopian Birr
export const formatCurrency = (amount, currency = DEFAULT_CURRENCY) => {
    const value = Number(amount);

    if (!Number.isFinite(value)) {
        return `${currency} 0.00`;
    }

    return new Intl.NumberFormat("en-ET", {
        style: "currency",
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(value);
};

// Format a number without currency symbol
export const formatNumber = (number) => {
    const value = Number(number);

    if (!Number.isFinite(value)) {
        return "0";
    }

    return new Intl.NumberFormat("en-ET").format(value);
};

// Calculate total price
export const calculateTotal = (quantity, unitPrice) => {
    const qty = Number(quantity);
    const price = Number(unitPrice);

    if (
        !Number.isFinite(qty) ||
        !Number.isFinite(price) ||
        qty < 0 ||
        price < 0
    ) {
        return 0;
    }

    return qty * price;
};

// Calculate profit
export const calculateProfit = (sellingPrice, costPrice, quantity = 1) => {
    const selling = Number(sellingPrice);
    const cost = Number(costPrice);
    const qty = Number(quantity);

    if (
        !Number.isFinite(selling) ||
        !Number.isFinite(cost) ||
        !Number.isFinite(qty) ||
        qty < 0
    ) {
        return 0;
    }

    return (selling - cost) * qty;
};
