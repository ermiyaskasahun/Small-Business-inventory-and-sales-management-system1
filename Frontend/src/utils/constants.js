
// ==============================
// SBISMS APPLICATION CONSTANTS
// ==============================

// Application information
export const APP_NAME = "SBISMS";

export const APP_DESCRIPTION =
    "Small Business Inventory and Sales Management System";

// API configuration
export const API_BASE_URL = "/api/v1";

// User roles
export const USER_ROLES = {
    OWNER: "OWNER",
    CASHIER: "CASHIER",
    INVENTORY_MANAGER: "INVENTORY_MANAGER"
};

// User role display names
export const ROLE_LABELS = {
    OWNER: "Business Owner",
    CASHIER: "Cashier",
    INVENTORY_MANAGER: "Inventory Manager"
};

// Product stock status
export const STOCK_STATUS = {
    IN_STOCK: "IN_STOCK",
    LOW_STOCK: "LOW_STOCK",
    OUT_OF_STOCK: "OUT_OF_STOCK"
};

// Sale status
export const SALE_STATUS = {
    COMPLETED: "COMPLETED",
    PENDING: "PENDING",
    CANCELLED: "CANCELLED"
};

// Return status
export const RETURN_STATUS = {
    APPROVED: "APPROVED",
    PENDING: "PENDING",
    REJECTED: "REJECTED"
};

// Pagination settings
export const PAGINATION = {
    DEFAULT_PAGE: 0,
    DEFAULT_SIZE: 10,
    MAX_SIZE: 100
};

// Currency settings
export const DEFAULT_CURRENCY = "ETB";

// Date format
export const DATE_FORMAT = "DD/MM/YYYY";
