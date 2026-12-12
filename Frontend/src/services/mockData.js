/**
 * Client-side mock database for SBISMS.
 *
 * The schema mirrors the backend JPA entities exactly:
 *   Product { name, sku, barcode, costPrice, sellingPrice, quantity,
 *             reorderLevel, expiryDate, categoryId, active }
 *   Sale    { receiptNumber, saleDate, totalAmount, discount, finalAmount,
 *             paymentMethod, customerId, cashierId, items[{productId, quantity, unitPrice, subtotal}] }
 *   Purchase{ purchaseNumber, purchaseDate, totalAmount, supplierId, receivedBy, items }
 *   SalesReturn { returnNumber, returnDate, reason, refundAmount, saleId, processedBy, items }
 *   StockMovement { movementType, quantity, reason, movementDate, productId, performedBy }
 *   Customer/Supplier { fullName/name, phone, email, address }
 *   User { fullName, username, role, active }
 *
 * Every service first attempts the real backend API. When the backend
 * endpoint is unavailable (or not implemented yet) the service falls
 * back to this localStorage-backed store, so the whole UI is fully
 * explorable and CRUD actions persist locally.
 *
 * Reset with: localStorage.removeItem("sbisms_db")
 */

const DB_KEY = "sbisms_db";
const LATENCY = 250; // ms, simulates network

function daysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    d.setHours(10, 15, 0, 0);
    return d.toISOString();
}
function futureDays(n) {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
}

function seed() {
    const categories = [
        { id: 1, name: "Electronics", description: "Phones, laptops, gadgets", active: true },
        { id: 2, name: "Pharmacy", description: "Medicines and health products", active: true },
        { id: 3, name: "Groceries", description: "Food and household items", active: true },
        { id: 4, name: "Accessories", description: "Cables, cases, chargers", active: true }
    ];

    const products = [
        { id: 1, name: "Samsung Galaxy A15", sku: "ELE-001", barcode: "629015001", costPrice: 1200, sellingPrice: 1499, quantity: 24, unit: "pcs", reorderLevel: 5, expiryDate: null, categoryId: 1, active: true, createdAt: daysAgo(40) },
        { id: 2, name: "HP Laptop 15-dw", sku: "ELE-002", barcode: "629015002", costPrice: 4300, sellingPrice: 5100, quantity: 3, unit: "pcs", reorderLevel: 3, expiryDate: null, categoryId: 1, active: true, createdAt: daysAgo(35) },
        { id: 3, name: "Wireless Mouse Logitech M170", sku: "ELE-003", barcode: "629015003", costPrice: 90, sellingPrice: 135, quantity: 52, unit: "pcs", reorderLevel: 10, expiryDate: null, categoryId: 4, active: true, createdAt: daysAgo(30) },
        { id: 4, name: "USB-C Cable 2m", sku: "ELE-004", barcode: "629015004", costPrice: 15, sellingPrice: 40, quantity: 8, unit: "pcs", reorderLevel: 20, expiryDate: null, categoryId: 4, active: true, createdAt: daysAgo(28) },
        { id: 5, name: "Bluetooth Earbuds TWS", sku: "ELE-005", barcode: "629015005", costPrice: 180, sellingPrice: 320, quantity: 30, unit: "pcs", reorderLevel: 8, expiryDate: null, categoryId: 1, active: true, createdAt: daysAgo(25) },
        { id: 6, name: "Paracetamol 500mg (box)", sku: "PHA-001", barcode: "629016001", costPrice: 12, sellingPrice: 20, quantity: 120, unit: "box", reorderLevel: 30, expiryDate: futureDays(420), categoryId: 2, active: true, createdAt: daysAgo(60) },
        { id: 7, name: "Amoxicillin 250mg", sku: "PHA-002", barcode: "629016002", costPrice: 45, sellingPrice: 75, quantity: 14, unit: "pack", reorderLevel: 25, expiryDate: futureDays(180), categoryId: 2, active: true, createdAt: daysAgo(50) },
        { id: 8, name: "Vitamin C 1000mg", sku: "PHA-003", barcode: "629016003", costPrice: 30, sellingPrice: 55, quantity: 40, unit: "pack", reorderLevel: 10, expiryDate: futureDays(240), categoryId: 2, active: true, createdAt: daysAgo(20) },
        { id: 9, name: "Sunflower Oil 5L", sku: "GRO-001", barcode: "629017001", costPrice: 320, sellingPrice: 385, quantity: 45, unit: "L", reorderLevel: 12, expiryDate: futureDays(150), categoryId: 3, active: true, createdAt: daysAgo(45) },
        { id: 10, name: "Rice 25kg Bag", sku: "GRO-002", barcode: "629017002", costPrice: 900, sellingPrice: 1100, quantity: 18, unit: "kg", reorderLevel: 6, expiryDate: null, categoryId: 3, active: true, createdAt: daysAgo(42) },
        { id: 11, name: "Sugar 1kg", sku: "GRO-003", barcode: "629017003", costPrice: 40, sellingPrice: 62, quantity: 3, unit: "kg", reorderLevel: 15, expiryDate: null, categoryId: 3, active: true, createdAt: daysAgo(15) },
        { id: 12, name: "Phone Case Universal", sku: "ACC-001", barcode: "629018001", costPrice: 25, sellingPrice: 70, quantity: 65, unit: "pcs", reorderLevel: 15, expiryDate: null, categoryId: 4, active: true, createdAt: daysAgo(18) },
        { id: 13, name: "Screen Protector (pack)", sku: "ACC-002", barcode: "629018002", costPrice: 10, sellingPrice: 35, quantity: 4, unit: "pack", reorderLevel: 25, expiryDate: null, categoryId: 4, active: true, createdAt: daysAgo(12) },
        { id: 14, name: "Power Bank 10000mAh", sku: "ACC-003", barcode: "629018003", costPrice: 160, sellingPrice: 275, quantity: 11, unit: "pcs", reorderLevel: 4, expiryDate: null, categoryId: 1, active: true, createdAt: daysAgo(8) }
    ];

    const suppliers = [
        { id: 1, name: "Abrarawe Electronics Ltd", phone: "+252 61 550 0011", email: "sales@abrarawe.com", address: "Mogadishu, Somalia", createdAt: daysAgo(90) },
        { id: 2, name: "MedSupply Wholesale", phone: "+252 61 550 0022", email: "orders@medsupply.so", address: "Hargeisa, Somalia", createdAt: daysAgo(80) },
        { id: 3, name: "Global Grocers Import", phone: "+252 61 550 0033", email: "info@globalgrocers.com", address: "Dubai, UAE", createdAt: daysAgo(70) },
        { id: 4, name: "AccessoryHub Trading", phone: "+252 61 550 0044", email: "hello@accessoryhub.so", address: "Mogadishu, Somalia", createdAt: daysAgo(55) }
    ];

    const customers = [
        { id: 1, fullName: "Walk-in Customer", phone: "", email: "", address: "", createdAt: daysAgo(90) },
        { id: 2, fullName: "Mohamed Ali", phone: "+252 61 200 1100", email: "m.ali@mail.com", address: "Mogadishu", createdAt: daysAgo(60) },
        { id: 3, fullName: "Amina Yusuf", phone: "+252 61 200 2200", email: "amina.y@mail.com", address: "Hargeisa", createdAt: daysAgo(45) },
        { id: 4, fullName: "Hodan Pharmacy (Wholesale)", phone: "+252 61 200 3300", email: "hodan.pharm@mail.com", address: "Mogadishu", createdAt: daysAgo(30) },
        { id: 5, fullName: "Bilan Cafe", phone: "+252 61 200 4400", email: "bilan.cafe@mail.com", address: "Mogadishu", createdAt: daysAgo(14) }
    ];

    const users = [
        { id: 1, fullName: "Abrarawe Owner", username: "owner", role: "OWNER", active: true, createdAt: daysAgo(120) },
        { id: 2, fullName: "Halima Cashier", username: "cashier", role: "CASHIER", active: true, createdAt: daysAgo(100) },
        { id: 3, fullName: "Khalid Stockman", username: "inventory", role: "INVENTORY_MANAGER", active: true, createdAt: daysAgo(90) },
        { id: 4, fullName: "Sagal Mohamed", username: "cashier2", role: "CASHIER", active: true, createdAt: daysAgo(20) }
    ];

    const movements = [
        { id: 1, movementType: "STOCK_IN", quantity: 20, reason: "Supplier delivery", movementDate: daysAgo(9), productId: 1, performedBy: 3 },
        { id: 2, movementType: "ADJUSTMENT", quantity: -5, reason: "Damaged items written off", movementDate: daysAgo(8), productId: 4, performedBy: 3 },
        { id: 3, movementType: "STOCK_OUT", quantity: -6, reason: "Breakage / expiry", movementDate: daysAgo(7), productId: 13, performedBy: 3 },
        { id: 4, movementType: "STOCK_IN", quantity: 50, reason: "Restock - Global Grocers", movementDate: daysAgo(6), productId: 11, performedBy: 3 },
        { id: 5, movementType: "STOCK_IN", quantity: 5, reason: "Supplier delivery", movementDate: daysAgo(5), productId: 2, performedBy: 1 },
        { id: 6, movementType: "ADJUSTMENT", quantity: -3, reason: "Expired batch removed", movementDate: daysAgo(3), productId: 7, performedBy: 3 },
        { id: 7, movementType: "STOCK_IN", quantity: 25, reason: "Restock - Abrarawe Electronics", movementDate: daysAgo(2), productId: 5, performedBy: 3 },
        { id: 8, movementType: "STOCK_IN", quantity: 100, reason: "Restock - MedSupply", movementDate: daysAgo(1), productId: 6, performedBy: 3 }
    ];

    const purchases = [
        { id: 1, purchaseNumber: "PO-1001", purchaseDate: daysAgo(9), totalAmount: 24000, supplierId: 1, receivedBy: 3, items: [{ productId: 1, quantity: 20, unitCost: 1200, subtotal: 24000 }] },
        { id: 2, purchaseNumber: "PO-1002", purchaseDate: daysAgo(6), totalAmount: 2000, supplierId: 3, receivedBy: 3, items: [{ productId: 11, quantity: 50, unitCost: 40, subtotal: 2000 }] },
        { id: 3, purchaseNumber: "PO-1003", purchaseDate: daysAgo(1), totalAmount: 1200, supplierId: 2, receivedBy: 3, items: [{ productId: 6, quantity: 100, unitCost: 12, subtotal: 1200 }] }
    ];

    const returns = [
        { id: 1, returnNumber: "RT-2001", returnDate: daysAgo(2), reason: "Wrong item purchased", refundAmount: 55, saleId: 2, processedBy: 2, items: [{ productId: 8, quantity: 1, unitPrice: 55, refundAmount: 55, restocked: true }] },
        { id: 2, returnNumber: "RT-2002", returnDate: daysAgo(4), reason: "Defective product", refundAmount: 70, saleId: 4, processedBy: 2, items: [{ productId: 12, quantity: 1, unitPrice: 70, refundAmount: 70, restocked: true }] }
    ];

    // Bootstrap the intermediate store so sale() can resolve its joins
    // before the final db object is assembled below.
    seedDb = { categories, products, suppliers, customers, users, movements, purchases, returns, credentialRequests: [], sales: [], seq: 100 };

    // Sales (schema mirrors Sale + SaleItem entities)
    seedDb.sales = [
        sale(1, 2, 0, [[1, 1], [3, 2]], "CASH", 2, 0),
        sale(2, 3, 0, [[6, 5], [8, 2]], "MPESA", 2, 1),
        sale(3, 4, 20, [[10, 2], [9, 1]], "CREDIT", 2, 1),
        sale(4, 1, 0, [[5, 1], [12, 2], [4, 3]], "CASH", 2, 2),
        sale(5, 2, 0, [[14, 1]], "CASH", 4, 2),
        sale(6, 5, 0, [[9, 3], [11, 2]], "CARD", 4, 3),
        sale(7, 4, 10, [[7, 2]], "CASH", 2, 3),
        sale(8, 2, 0, [[2, 1], [13, 1]], "CASH", 2, 4),
        sale(9, 1, 0, [[6, 10], [11, 1]], "MPESA", 3, 5),
        sale(10, 3, 0, [[3, 1], [4, 2], [12, 1]], "CASH", 3, 5)
    ];

    const db = { categories, products, suppliers, customers, users, movements, purchases, returns, credentialRequests: [], sales: seedDb.sales, seq: 100 };
    return db;
}

function sale(id, customerId, discount, lines, paymentMethod, cashierId, daysBack) {
    const db = seedDb;
    const customer = db.customers.find((c) => c.id === customerId);
    const items = lines.map(([pid, qty]) => {
        const p = db.products.find((x) => x.id === pid);
        return {
            productId: p.id,
            name: p.name,
            sku: p.sku,
            unit: p.unit || "pcs",
            costPrice: p.costPrice,
            quantity: qty,
            unitPrice: p.sellingPrice,
            subtotal: +(p.sellingPrice * qty).toFixed(2)
        };
    });
    const totalAmount = +items.reduce((s, i) => s + i.subtotal, 0).toFixed(2);
    const d = new Date();
    d.setDate(d.getDate() - daysBack);
    d.setHours(9 + (id % 8), (id * 7) % 60, 0, 0);
    return {
        id,
        receiptNumber: `RCP-${1000 + id}`,
        saleDate: d.toISOString(),
        totalAmount,
        discount,
        finalAmount: +(totalAmount - discount).toFixed(2),
        paymentMethod,
        customerId,
        customerName: customer ? customer.fullName : "Walk-in Customer",
        cashierId,
        cashierName: (db.users.find((u) => u.id === cashierId) || {}).fullName || "Cashier",
        costTotal: +items.reduce((s, i) => s + i.costPrice * i.quantity, 0).toFixed(2),
        profit: +items.reduce((s, i) => s + (i.unitPrice - i.costPrice) * i.quantity, 0).toFixed(2),
        status: "COMPLETED",
        items
    };
}

// -- Bootstrap --------------------------------------------------------------
let seedDb = null;
let db = null;

function getDb() {
    if (db) return db;
    seedDb = seed();
    try {
        const raw = localStorage.getItem(DB_KEY);
        if (raw) {
            db = JSON.parse(raw);
            return db;
        }
    } catch (e) {
        /* corrupted storage - reseed */
    }
    db = JSON.parse(JSON.stringify(seedDb));
    persist();
    return db;
}

function persist() {
    try {
        localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch (e) {
        /* storage unavailable - keep in-memory only */
    }
}

const delay = (ms = LATENCY) => new Promise((r) => setTimeout(r, ms));
const nextId = () => ++getDb().seq;

// -- Generic collection operations -------------------------------------------
function list(col) {
    return [...getDb()[col]].sort((a, b) => b.id - a.id);
}

function find(col, id) {
    return getDb()[col].find((x) => x.id === Number(id)) || null;
}

function insert(col, record) {
    const d = getDb();
    const rec = { ...record, id: nextId(), createdAt: new Date().toISOString() };
    if (col === "sales" || col === "movements" || col === "returns") {
        // these carry their own timestamps
        if (record.saleDate) rec.saleDate = record.saleDate;
        if (record.movementDate) rec.movementDate = record.movementDate;
        if (record.returnDate) rec.returnDate = record.returnDate;
    }
    d[col].unshift(rec);
    persist();
    return rec;
}

function update(col, id, patch) {
    const d = getDb();
    const idx = d[col].findIndex((x) => x.id === Number(id));
    if (idx === -1) return null;
    d[col][idx] = { ...d[col][idx], ...patch };
    persist();
    return d[col][idx];
}

function remove(col, id) {
    const d = getDb();
    d[col] = d[col].filter((x) => x.id !== Number(id));
    persist();
    return true;
}

// -- Enrichment (joins the backend would do) ----------------------------------

function enrichProduct(p) {
    const cat = p.categoryId ? find("categories", p.categoryId) : null;
    return {
        ...p,
        unit: p.unit || "pcs",
        categoryName: cat ? cat.name : "Uncategorized",
        stockStatus:
            p.quantity <= 0 ? "OUT" : p.quantity <= p.reorderLevel ? "LOW" : "OK",
        stockValue: +(p.quantity * p.costPrice).toFixed(2)
    };
}

function enrichMovement(m) {
    const p = m.productId ? find("products", m.productId) : null;
    const u = m.performedBy ? find("users", m.performedBy) : null;
    return {
        ...m,
        unit: m.unit || (p ? p.unit || "pcs" : "pcs"),
        productName: p ? p.name : (m.productName || "—"),
        performedByName: u ? u.fullName : (m.performedByName || "—"),
        performedByRole: u ? u.role : (m.performedByRole || "—")
    };
}

// -- Domain helpers ------------------------------------------------------------

function lowStock() {
    return getDb()
        .products.filter((p) => p.quantity <= p.reorderLevel)
        .map(enrichProduct);
}

function dashboard() {
    const d = getDb();
    const today = new Date().toDateString();
    const todaySales = d.sales.filter(
        (s) => new Date(s.saleDate).toDateString() === today
    );
    const trend = [];
    for (let i = 6; i >= 0; i--) {
        const day = new Date();
        day.setDate(day.getDate() - i);
        const ds = day.toDateString();
        const daySales = d.sales.filter(
            (s) => new Date(s.saleDate).toDateString() === ds
        );
        trend.push({
            date: day.toISOString().slice(0, 10),
            label: day.toLocaleDateString(undefined, { weekday: "short" }),
            revenue: +daySales.reduce((s, x) => s + x.finalAmount, 0).toFixed(2),
            profit: +daySales.reduce((s, x) => s + x.profit, 0).toFixed(2),
            count: daySales.length
        });
    }
    return {
        trend,
        todaySalesCount: todaySales.length,
        todayRevenue: +todaySales.reduce((s, x) => s + x.finalAmount, 0).toFixed(2),
        todayProfit: +todaySales.reduce((s, x) => s + x.profit, 0).toFixed(2),
        totalProducts: d.products.length,
        totalCustomers: d.customers.length,
        totalSuppliers: d.suppliers.length,
        lowStockCount: lowStock().length,
        inventoryValue: +d.products.reduce(
            (s, p) => s + p.quantity * p.costPrice, 0
        ).toFixed(2)
    };
}

function createSale(payload) {
    const d = getDb();
    const customer =
        d.customers.find((c) => c.id === Number(payload.customerId)) || d.customers[0];

    const items = payload.items.map((l) => {
        const p = find("products", l.productId);
        if (!p) throw new Error("Product not found");
        if (p.quantity < l.quantity)
            throw new Error(`Insufficient stock for ${p.name} (available: ${p.quantity})`);
        const unitPrice = p.sellingPrice;
        return {
            productId: p.id,
            name: p.name,
            sku: p.sku,
            unit: p.unit || "pcs",
            costPrice: p.costPrice,
            quantity: l.quantity,
            unitPrice,
            subtotal: +(unitPrice * l.quantity).toFixed(2)
        };
    });

    const totalAmount = +items.reduce((s, i) => s + i.subtotal, 0).toFixed(2);
    const discount = payload.discount || 0;
    const rec = insert("sales", {
        receiptNumber: "",
        saleDate: new Date().toISOString(),
        totalAmount,
        discount,
        finalAmount: +(totalAmount - discount).toFixed(2),
        paymentMethod: payload.paymentMethod || "CASH",
        amountTendered: payload.amountTendered ?? null,
        changeAmount: payload.changeAmount ?? null,
        paymentReference: payload.paymentReference || null,
        paymentPhone: payload.paymentPhone || null,
        paymentNotes: payload.paymentNotes || null,
        customerId: customer.id,
        customerName: customer.fullName,
        cashierId: payload.cashierId,
        cashierName: payload.cashierName || "Cashier",
        costTotal: +items.reduce((s, i) => s + i.costPrice * i.quantity, 0).toFixed(2),
        profit: +(totalAmount - discount - items.reduce((s, i) => s + i.costPrice * i.quantity, 0)).toFixed(2),
        status: "COMPLETED",
        items
    });
    rec.receiptNumber = `RCP-${1000 + rec.id}`;
    persist();

    items.forEach((i) => {
        const p = find("products", i.productId);
        update("products", p.id, { quantity: p.quantity - i.quantity });
        insert("movements", {
            movementType: "SALE",
            quantity: -i.quantity,
            reason: `Sale ${rec.receiptNumber}`,
            movementDate: rec.saleDate,
            productId: p.id,
            performedBy: payload.cashierId
        });
    });
    return rec;
}

function createReturn(payload) {
    // payload: { saleId, items: [{productId, quantity}], reason, processedBy, restock }
    const s = find("sales", payload.saleId);
    if (!s) throw new Error("Sale/receipt not found");

    const items = payload.items.map((l) => {
        const si = s.items.find((x) => x.productId === Number(l.productId));
        if (!si) throw new Error("Item not part of this sale");
        if (l.quantity > si.quantity)
            throw new Error(`Cannot return more than sold (${si.name}: ${si.quantity})`);
        const refundAmount = +(si.unitPrice * l.quantity).toFixed(2);
        return {
            productId: si.productId,
            name: si.name,
            quantity: l.quantity,
            unitPrice: si.unitPrice,
            refundAmount,
            restocked: !!payload.restock
        };
    });

    const refundTotal = +items.reduce((t, i) => t + i.refundAmount, 0).toFixed(2);
    const rec = insert("returns", {
        returnNumber: "",
        returnDate: new Date().toISOString(),
        reason: payload.reason || "Customer return",
        refundAmount: refundTotal,
        saleId: s.id,
        receiptNumber: s.receiptNumber,
        customerName: s.customerName,
        processedBy: payload.processedBy,
        items
    });
    rec.returnNumber = `RT-${2000 + rec.id}`;
    persist();

    if (payload.restock !== false) {
        items.forEach((i) => {
            const p = find("products", i.productId);
            if (p) {
                update("products", p.id, { quantity: p.quantity + i.quantity });
                insert("movements", {
                    movementType: "RETURN",
                    quantity: i.quantity,
                    reason: `Return ${rec.returnNumber}`,
                    movementDate: rec.returnDate,
                    productId: p.id,
                    performedBy: payload.processedBy
                });
            }
        });
    }
    return rec;
}

function createPurchase(payload) {
    // payload: { supplierId, receivedBy, items: [{productId, quantity, unitCost}], reason }
    const supplier = find("suppliers", payload.supplierId);
    if (!supplier) throw new Error("Supplier not found");

    const items = payload.items.map((l) => {
        const p = find("products", l.productId);
        if (!p) throw new Error("Product not found");
        const unitCost = l.unitCost != null ? l.unitCost : p.costPrice;
        return {
            productId: p.id,
            name: p.name,
            quantity: l.quantity,
            unitCost,
            subtotal: +(unitCost * l.quantity).toFixed(2)
        };
    });

    const rec = insert("purchases", {
        purchaseNumber: "",
        purchaseDate: new Date().toISOString(),
        totalAmount: +items.reduce((s, i) => s + i.subtotal, 0).toFixed(2),
        supplierId: supplier.id,
        supplierName: supplier.name,
        receivedBy: payload.receivedBy,
        items
    });
    rec.purchaseNumber = `PO-${1000 + rec.id}`;
    persist();

    items.forEach((i) => {
        const p = find("products", i.productId);
        update("products", p.id, {
            quantity: p.quantity + i.quantity,
            costPrice: i.unitCost
        });
        insert("movements", {
            movementType: "STOCK_IN",
            quantity: i.quantity,
            reason: `Purchase ${rec.purchaseNumber}`,
            movementDate: rec.purchaseDate,
            productId: p.id,
            performedBy: payload.receivedBy
        });
    });
    return rec;
}

function stockOperation({ productId, movementType, quantity, unit, reason, performedBy }) {
    const p = find("products", productId);
    if (!p) throw new Error("Product not found");
    const qty = Number(quantity);
    if (!qty || qty <= 0) throw new Error("Quantity must be positive");

    const patch = unit ? { unit } : {};
    if (movementType === "STOCK_IN") {
        update("products", p.id, { ...patch, quantity: p.quantity + qty });
    } else {
        if (p.quantity < qty)
            throw new Error(`Insufficient stock (available: ${p.quantity})`);
        update("products", p.id, { ...patch, quantity: p.quantity - qty });
    }
    const rec = insert("movements", {
        movementType,
        quantity: movementType === "STOCK_IN" ? qty : -qty,
        unit: unit || p.unit || "pcs",
        reason: reason || (movementType === "STOCK_IN" ? "Stock received" : "Stock removed"),
        movementDate: new Date().toISOString(),
        productId: p.id,
        performedBy
    });
    return enrichMovement(rec);
}

function report({ from, to } = {}) {
    const d = getDb();
    const start = from ? new Date(from + "T00:00:00") : new Date(Date.now() - 7 * 864e5);
    const end = to ? new Date(to + "T23:59:59") : new Date();
    const sales = d.sales.filter((s) => {
        const t = new Date(s.saleDate);
        return t >= start && t <= end;
    });
    const byDay = {};
    sales.forEach((s) => {
        const key = s.saleDate.slice(0, 10);
        byDay[key] = byDay[key] || { date: key, revenue: 0, profit: 0, count: 0 };
        byDay[key].revenue += s.finalAmount;
        byDay[key].profit += s.profit;
        byDay[key].count += 1;
    });
    const byProduct = {};
    sales.forEach((s) =>
        s.items.forEach((i) => {
            byProduct[i.productId] = byProduct[i.productId] || {
                name: i.name, quantity: 0, revenue: 0, profit: 0
            };
            byProduct[i.productId].quantity += i.quantity;
            byProduct[i.productId].revenue += i.subtotal;
            byProduct[i.productId].profit += (i.unitPrice - i.costPrice) * i.quantity;
        })
    );
    return {
        period: {
            from: new Date(start).toISOString().slice(0, 10),
            to: new Date(end).toISOString().slice(0, 10)
        },
        totals: {
            salesCount: sales.length,
            revenue: +sales.reduce((s, x) => s + x.finalAmount, 0).toFixed(2),
            profit: +sales.reduce((s, x) => s + x.profit, 0).toFixed(2),
            discount: +sales.reduce((s, x) => s + (x.discount || 0), 0).toFixed(2)
        },
        byDay: Object.values(byDay).sort((a, b) => a.date.localeCompare(b.date)),
        byProduct: Object.values(byProduct)
            .map((p) => ({ ...p, revenue: +p.revenue.toFixed(2), profit: +p.profit.toFixed(2) }))
            .sort((a, b) => b.revenue - a.revenue),
        sales
    };
}

// -- Mock auth -----------------------------------------------------------------
const MOCK_CREDENTIALS = [
    { username: "owner", password: "owner123", userId: 1 },
    { username: "cashier", password: "cashier123", userId: 2 },
    { username: "inventory", password: "inv1234", userId: 3 }
];

function mockLogin(username, password) {
    const cred = MOCK_CREDENTIALS.find(
        (c) => c.username === username.toLowerCase() && c.password === password
    );
    if (!cred) throw new Error("Invalid username or password");
    const user = find("users", cred.userId);
    return { user: { ...user }, token: `mock-jwt-${user.id}-${Date.now()}` };
}

function generateBarcode() {
    return "62" + Math.floor(90000000 * Math.random() + 10000000) + Math.floor(9 * Math.random());
}

function getProfile() {
    let current = null;
    try {
        current = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        current = null;
    }
    const d = getDb();
    d.credentialRequests = d.credentialRequests || [];
    const requests = current
        ? d.credentialRequests.filter((r) => r.userId === current.id)
        : [];
    return { user: current, requests };
}

function submitCredentialChange(payload) {
    let current = null;
    try {
        current = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        current = null;
    }
    if (!current) throw new Error("Not authenticated");
    const d = getDb();
    d.credentialRequests = d.credentialRequests || [];

    if (current.role === "OWNER") {
        const updated = update("users", current.id, {
            username: payload.newUsername || current.username
        }) || { ...current, username: payload.newUsername || current.username };
        return {
            status: "APPLIED",
            message: "Credentials updated immediately.",
            token: `mock-jwt-${updated.id}-${Date.now()}`,
            user: updated
        };
    }

    const req = {
        id: nextId(),
        userId: current.id,
        userFullName: current.fullName,
        userRole: current.role,
        currentUsername: current.username,
        requestedUsername: payload.newUsername || null,
        hasPasswordChange: !!payload.newPassword,
        reason: payload.reason || null,
        status: "PENDING",
        requestedAt: new Date().toISOString()
    };
    d.credentialRequests.unshift(req);
    persist();
    return {
        status: "PENDING",
        message: "Credential change request submitted for Owner approval.",
        request: req
    };
}

function getCredentialRequests(status) {
    const d = getDb();
    d.credentialRequests = d.credentialRequests || [];
    if (status) {
        return d.credentialRequests.filter((r) => r.status === status);
    }
    return [...d.credentialRequests];
}

function reviewCredentialRequest(id, status, reviewNote) {
    const d = getDb();
    d.credentialRequests = d.credentialRequests || [];
    const req = d.credentialRequests.find((r) => r.id === Number(id));
    if (!req) throw new Error("Request not found");
    req.status = status;
    req.reviewedAt = new Date().toISOString();
    req.reviewNote = reviewNote || null;
    if (status === "APPROVED" && req.requestedUsername) {
        update("users", req.userId, { username: req.requestedUsername });
    }
    persist();
    return req;
}

export const mock = {
    list,
    find,
    insert,
    update,
    remove,
    enrichProduct,
    enrichMovement,
    lowStock,
    dashboard,
    createSale,
    createReturn,
    createPurchase,
    stockOperation,
    report,
    login: mockLogin,
    generateBarcode,
    getProfile,
    submitCredentialChange,
    getCredentialRequests,
    reviewCredentialRequest,
    delay,
    reset: () => {
        localStorage.removeItem(DB_KEY);
        db = null;
        getDb();
    }
};

export default mock;
