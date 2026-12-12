/**
 * Role-based access control matrix.
 * Roles mirror the backend User.role values.
 */

export const ROLES = {
    OWNER: "OWNER",
    CASHIER: "CASHIER",
    INVENTORY_MANAGER: "INVENTORY_MANAGER"
};

export const ROLE_LABELS = {
    OWNER: "Owner",
    CASHIER: "Cashier",
    INVENTORY_MANAGER: "Inventory Manager"
};

export const ROLE_COLORS = {
    OWNER: "gold",
    CASHIER: "blue",
    INVENTORY_MANAGER: "green"
};

// Route keys -> roles allowed to access them
export const ROUTE_ACCESS = {
    dashboard: [ROLES.OWNER, ROLES.CASHIER, ROLES.INVENTORY_MANAGER],
    products: [ROLES.OWNER, ROLES.INVENTORY_MANAGER, ROLES.CASHIER],
    categories: [ROLES.OWNER, ROLES.INVENTORY_MANAGER],
    inventory: [ROLES.OWNER, ROLES.INVENTORY_MANAGER],
    purchases: [ROLES.OWNER, ROLES.INVENTORY_MANAGER],
    pos: [ROLES.OWNER, ROLES.CASHIER],
    sales: [ROLES.OWNER, ROLES.CASHIER],
    "sales-history": [ROLES.OWNER, ROLES.CASHIER],
    returns: [ROLES.OWNER, ROLES.CASHIER],
    suppliers: [ROLES.OWNER, ROLES.INVENTORY_MANAGER],
    customers: [ROLES.OWNER, ROLES.CASHIER],
    reports: [ROLES.OWNER],
    users: [ROLES.OWNER],
    settings: [ROLES.OWNER, ROLES.CASHIER, ROLES.INVENTORY_MANAGER],
    profile: [ROLES.OWNER, ROLES.CASHIER, ROLES.INVENTORY_MANAGER]
};

// Action-level permissions (used for buttons/controls on pages)
export const CAN = {
    // Products
    createProduct: [ROLES.OWNER, ROLES.INVENTORY_MANAGER],
    editProduct: [ROLES.OWNER, ROLES.INVENTORY_MANAGER],
    deleteProduct: [ROLES.OWNER],
    // Stock
    stockOperations: [ROLES.OWNER, ROLES.INVENTORY_MANAGER],
    createPurchase: [ROLES.OWNER, ROLES.INVENTORY_MANAGER],
    // Sales
    createSale: [ROLES.OWNER, ROLES.CASHIER],
    processReturn: [ROLES.OWNER, ROLES.CASHIER],
    // Directory
    manageSuppliers: [ROLES.OWNER, ROLES.INVENTORY_MANAGER],
    manageCustomers: [ROLES.OWNER, ROLES.CASHIER],
    // Management
    manageUsers: [ROLES.OWNER],
    viewReports: [ROLES.OWNER]
};

export function can(role, action) {
    const allowed = CAN[action];
    if (!allowed) return false;
    return allowed.includes(role);
}

export function canAccessRoute(role, routeKey) {
    const allowed = ROUTE_ACCESS[routeKey];
    if (!allowed) return false;
    return allowed.includes(role);
}

// Human-readable matrix for the User Management permission table
export const PERMISSION_MATRIX = [
    {
        feature: "Dashboard overview",
        owner: "view", cashier: "view", inventory: "view"
    },
    { feature: "Products catalog", owner: "manage", cashier: "view", inventory: "manage" },
    { feature: "Categories", owner: "manage", cashier: "view", inventory: "manage" },
    { feature: "Stock-In / Purchases", owner: "manage", cashier: "no", inventory: "manage" },
    { feature: "Stock-Out / Adjustments", owner: "manage", cashier: "no", inventory: "manage" },
    { feature: "POS / New Sale", owner: "manage", cashier: "manage", inventory: "no" },
    { feature: "Sales history & receipts", owner: "manage", cashier: "view", inventory: "no" },
    { feature: "Sales returns", owner: "manage", cashier: "manage", inventory: "no" },
    { feature: "Suppliers directory", owner: "manage", cashier: "no", inventory: "manage" },
    { feature: "Customers directory", owner: "manage", cashier: "manage", inventory: "view" },
    { feature: "Reports (daily/weekly/monthly)", owner: "manage", cashier: "no", inventory: "no" },
    { feature: "User & role management", owner: "manage", cashier: "no", inventory: "no" }
];
