import React from "react";
import { useNavigate } from "react-router-dom";
import {
    ShoppingCart,
    DollarSign,
    TrendingUp,
    Package,
    AlertTriangle,
    Plus,
    Boxes,
    ReceiptText,
    Clock,
    PackageX,
    Activity
} from "lucide-react";
import useApiData from "../hooks/useApiData";
import reportService from "../services/reportService";
import saleService from "../services/saleService";
import productService from "../services/productService";
import stockService from "../services/stockService";
import StatCard from "../components/StatCard";
import Skeleton from "../components/Skeleton";
import TrendChart from "../components/TrendChart";
import LowStockWidget from "../components/LowStockWidget";
import CredentialRequestsPanel from "../components/CredentialRequestsPanel";
import { money, timeOnly, dateTime, paymentMethodLabel } from "../utils/format";
import useAuth from "../hooks/useAuth";

function Dashboard() {
    const navigate = useNavigate();
    const { user, role, fullName } = useAuth();

    const isOwner = role === "OWNER";
    const isCashier = role === "CASHIER";
    const isInventory = role === "INVENTORY_MANAGER";
    const canSell = isOwner || isCashier;
    const canStock = isOwner || isInventory;

    const { data: kpi, loading } = useApiData(
        () => reportService.getDashboard(),
        [role]
    );
    const { data: recent, loading: salesLoading } = useApiData(
        () => (canSell ? saleService.getAll() : Promise.resolve({ data: [] })),
        [canSell]
    );
    const { data: productsData, loading: productsLoading } = useApiData(
        () => (isInventory ? productService.getAll() : Promise.resolve({ data: [] })),
        [isInventory]
    );
    const { data: movementsData, loading: movementsLoading } = useApiData(
        () => (isInventory ? stockService.getMovements() : Promise.resolve({ data: [] })),
        [isInventory]
    );

    const d = kpi?.data;
    const allSales = recent?.data || [];

    // For Cashiers, scope recent transactions to their own sales
    const scopedSales = isCashier
        ? allSales.filter((s) => {
              const cid = s.cashierId ?? s.cashier?.id;
              const cuser = s.cashier?.username;
              if (user?.id && cid != null) return Number(cid) === Number(user.id);
              if (user?.username && cuser) return cuser === user.username;
              return true;
          })
        : allSales;

    const recentSales = scopedSales.slice(0, 6);

    const todayStr = new Date().toDateString();
    const myTodaySales = scopedSales.filter(
        (s) => s.saleDate && new Date(s.saleDate).toDateString() === todayStr
    );
    const myTodayCount = d?.myTodaySalesCount ?? myTodaySales.length;
    const myTodayRevenue =
        d?.myTodayRevenue ??
        myTodaySales.reduce((sum, s) => sum + (Number(s.finalAmount) || 0), 0);

    const products = productsData?.data || [];
    const outOfStockItems = products.filter((p) => (p.quantity ?? 0) <= 0);
    const lowStockOnlyCount = products.filter(
        (p) => (p.quantity ?? 0) > 0 && (p.quantity ?? 0) <= (p.reorderLevel ?? 0)
    ).length;
    const recentMovements = (movementsData?.data || []).slice(0, 8);

    // ── CASHIER DASHBOARD ───────────────────────────────────────────────
    if (isCashier) {
        return (
            <div className="page">
                <div className="page-actions">
                    <button className="btn btn-primary" onClick={() => navigate("/pos")}>
                        <ShoppingCart size={16} /> Open POS / New Sale
                    </button>
                    <button className="btn btn-outline" onClick={() => navigate("/sales-history")}>
                        <ReceiptText size={16} /> Sales History
                    </button>
                    <button className="btn btn-outline" onClick={() => navigate("/returns")}>
                        ↩ Process Return
                    </button>
                </div>

                {loading && !d ? (
                    <Skeleton card count={4} />
                ) : (
                    <div className="kpi-grid four">
                        <StatCard
                            className="stagger-item stagger-1"
                            icon={<ShoppingCart size={22} />}
                            label="My Sales Today"
                            value={myTodayCount}
                            sub="receipts processed today"
                            tone="primary"
                            onClick={() => navigate("/sales-history")}
                        />
                        <StatCard
                            className="stagger-item stagger-2"
                            icon={<DollarSign size={22} />}
                            label="My Revenue Today"
                            value={money(myTodayRevenue)}
                            sub="personal shift sales total"
                            tone="success"
                        />
                        <StatCard
                            className="stagger-item stagger-3"
                            icon={<Clock size={22} />}
                            label="Shift Status"
                            value={d?.shiftStatus === "ACTIVE" || !d ? "Active" : d.shiftStatus}
                            sub={`Signed in as ${fullName}`}
                            tone="info"
                        />
                        <StatCard
                            className="stagger-item stagger-4"
                            icon={<Package size={22} />}
                            label="Catalog Products"
                            value={d?.totalProducts ?? 0}
                            sub={`${d?.totalCustomers ?? 0} customers`}
                            tone="neutral"
                            onClick={() => navigate("/products")}
                        />
                    </div>
                )}

                <div className="dashboard-grid">
                    <div className="card span-2">
                        <header className="card-header">
                            <h3>
                                <ReceiptText size={17} /> My Recent Transactions
                            </h3>
                            <button
                                className="btn btn-sm btn-outline"
                                onClick={() => navigate("/sales-history")}
                            >
                                View all
                            </button>
                        </header>
                        {salesLoading ? (
                            <Skeleton rows={5} />
                        ) : recentSales.length === 0 ? (
                            <p className="muted pad">
                                No transactions recorded yet. Open POS to process your first sale.
                            </p>
                        ) : (
                            <ul className="recent-sales">
                                {recentSales.map((s) => (
                                    <li
                                        key={s.id}
                                        onClick={() => navigate(`/sales-history?sale=${s.id}`)}
                                        role="button"
                                    >
                                        <div className="rs-main">
                                            <strong>{s.receiptNumber}</strong>
                                            <span className="muted">
                                                {s.customerName || s.customer?.fullName || "Walk-in Customer"} ·{" "}
                                                {paymentMethodLabel(s.paymentMethod)} · {(s.items || []).length} item(s)
                                            </span>
                                        </div>
                                        <div className="rs-right">
                                            <strong>{money(s.finalAmount)}</strong>
                                            <span className="muted">{timeOnly(s.saleDate)}</span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className="card">
                        <header className="card-header">
                            <h3>Cashier Quick Actions</h3>
                        </header>
                        <div className="quick-actions">
                            <button className="quick-action" onClick={() => navigate("/pos")}>
                                🛒 New Sale (POS)
                            </button>
                            <button className="quick-action" onClick={() => navigate("/sales-history")}>
                                🧾 Sales History
                            </button>
                            <button className="quick-action" onClick={() => navigate("/returns")}>
                                ↩ Process Return
                            </button>
                            <button className="quick-action" onClick={() => navigate("/customers")}>
                                👥 Customers
                            </button>
                            <button className="quick-action" onClick={() => navigate("/profile")}>
                                🔐 Profile &amp; Account
                            </button>
                        </div>
                    </div>
                </div>

                {d?.trend && (
                    <div className="card" style={{ marginTop: "18px" }}>
                        <header className="card-header">
                            <h3>My Sales — last 7 days</h3>
                        </header>
                        <TrendChart data={d.trend} />
                    </div>
                )}
            </div>
        );
    }

    // ── INVENTORY MANAGER DASHBOARD ─────────────────────────────────────
    if (isInventory) {
        const totalProds = d?.totalProducts ?? products.length;
        const lowCount = d?.lowStockCount ?? (outOfStockItems.length + lowStockOnlyCount);
        const outCount = d?.outOfStockCount ?? outOfStockItems.length;

        return (
            <div className="page">
                <div className="page-actions">
                    <button className="btn btn-primary" onClick={() => navigate("/purchases?new=1")}>
                        <Boxes size={16} /> Stock-In / Purchase
                    </button>
                    <button className="btn btn-outline" onClick={() => navigate("/products?new=1")}>
                        <Plus size={16} /> Add Product
                    </button>
                    <button className="btn btn-outline" onClick={() => navigate("/inventory")}>
                        Inventory &amp; Adjustments
                    </button>
                </div>

                {(loading || productsLoading) && !d && products.length === 0 ? (
                    <Skeleton card count={4} />
                ) : (
                    <div className="kpi-grid four">
                        <StatCard
                            className="stagger-item stagger-1"
                            icon={<Package size={22} />}
                            label="Total Products"
                            value={totalProds}
                            sub={`${d?.totalSuppliers ?? 0} suppliers`}
                            tone="primary"
                            onClick={() => navigate("/products")}
                        />
                        <StatCard
                            className="stagger-item stagger-2"
                            icon={<AlertTriangle size={22} />}
                            label="Low-Stock Alerts"
                            value={lowCount}
                            sub={lowCount ? "at or below reorder level" : "all stock healthy"}
                            tone={lowCount ? "warning" : "success"}
                            onClick={() => navigate("/inventory?filter=low")}
                        />
                        <StatCard
                            className="stagger-item stagger-3"
                            icon={<PackageX size={22} />}
                            label="Out-of-Stock Items"
                            value={outCount}
                            sub={outCount ? "immediate restock needed" : "no stockouts"}
                            tone={outCount ? "danger" : "success"}
                            onClick={() => navigate("/inventory?filter=low")}
                        />
                        <StatCard
                            className="stagger-item stagger-4"
                            icon={<DollarSign size={22} />}
                            label="Inventory Value"
                            value={money(d?.inventoryValue ?? 0)}
                            sub="at cost price"
                            tone="info"
                        />
                    </div>
                )}

                <div className="dashboard-grid">
                    <LowStockWidget />

                    <div className="card">
                        <header className="card-header">
                            <h3>
                                <PackageX size={17} className="warn-icon" /> Out-of-Stock Items
                            </h3>
                            <button
                                className="btn btn-sm btn-outline"
                                onClick={() => navigate("/inventory?filter=low")}
                            >
                                Manage
                            </button>
                        </header>
                        {productsLoading ? (
                            <Skeleton rows={4} />
                        ) : outOfStockItems.length === 0 ? (
                            <p className="all-clear">✓ Zero out-of-stock products.</p>
                        ) : (
                            <ul className="low-stock-list">
                                {outOfStockItems.slice(0, 5).map((p) => (
                                    <li
                                        key={p.id}
                                        onClick={() => navigate("/inventory?filter=low")}
                                        role="button"
                                    >
                                        <div className="ls-info">
                                            <strong>{p.name}</strong>
                                            <span className="ls-meta">
                                                {p.sku || "—"} · {p.categoryName || p.category?.name || "Uncategorized"}
                                            </span>
                                        </div>
                                        <div className="ls-qty">
                                            <span className="ls-count">0 {p.unit || "pcs"}</span>
                                            <span className="ls-threshold">reorder at {p.reorderLevel} {p.unit || "pcs"}</span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className="card">
                        <header className="card-header">
                            <h3>Inventory Quick Actions</h3>
                        </header>
                        <div className="quick-actions">
                            <button className="quick-action" onClick={() => navigate("/products?new=1")}>
                                📦 Add Product
                            </button>
                            <button className="quick-action" onClick={() => navigate("/purchases?new=1")}>
                                🚚 Stock-In / Purchase
                            </button>
                            <button className="quick-action" onClick={() => navigate("/inventory")}>
                                📊 Stock Movements
                            </button>
                            <button className="quick-action" onClick={() => navigate("/suppliers")}>
                                🏭 Suppliers
                            </button>
                            <button className="quick-action" onClick={() => navigate("/profile")}>
                                🔐 Profile &amp; Account
                            </button>
                        </div>
                    </div>
                </div>

                <div className="card" style={{ marginTop: "18px" }}>
                    <header className="card-header">
                        <h3>
                            <Activity size={17} /> Recent Stock-In / Stock-Out Activity
                        </h3>
                        <button
                            className="btn btn-sm btn-outline"
                            onClick={() => navigate("/inventory")}
                        >
                            View all
                        </button>
                    </header>
                    {movementsLoading ? (
                        <Skeleton rows={5} />
                    ) : recentMovements.length === 0 ? (
                        <p className="muted pad">No stock movements recorded yet.</p>
                    ) : (
                        <ul className="recent-sales">
                            {recentMovements.map((m) => {
                                const unit = m.unit || m.product?.unit || "pcs";
                                return (
                                    <li key={m.id} onClick={() => navigate("/inventory")} role="button">
                                        <div className="rs-main">
                                            <strong>
                                                {m.productName || m.product?.name || "Product"}{" "}
                                                <span className={`mv-badge mv-${m.movementType}`}>
                                                    {(m.movementType || "").replace("_", " ")}
                                                </span>
                                            </strong>
                                            <span className="muted">
                                                {m.reason || "—"} · {m.performedByName || m.performedBy?.fullName || "System"}
                                            </span>
                                        </div>
                                        <div className="rs-right">
                                            <strong className={m.quantity < 0 ? "neg" : "pos"}>
                                                {m.quantity > 0 ? `+${m.quantity}` : m.quantity} {unit}
                                            </strong>
                                            <span className="muted">{dateTime(m.movementDate || m.createdAt)}</span>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            </div>
        );
    }

    // ── OWNER DASHBOARD ─────────────────────────────────────────────────
    return (
        <div className="page">
            <div className="page-actions">
                {canSell && (
                    <button className="btn btn-primary" onClick={() => navigate("/pos")}>
                        <ShoppingCart size={16} /> New Sale
                    </button>
                )}
                {canStock && (
                    <>
                        <button className="btn btn-outline" onClick={() => navigate("/products?new=1")}>
                            <Plus size={16} /> Add Product
                        </button>
                        <button className="btn btn-outline" onClick={() => navigate("/purchases?new=1")}>
                            <Boxes size={16} /> Stock-In
                        </button>
                    </>
                )}
            </div>

            {loading || !d ? (
                <Skeleton card count={5} />
            ) : (
                <div className="kpi-grid">
                    <StatCard
                        className="stagger-item stagger-1"
                        icon={<ShoppingCart size={22} />}
                        label="Today's Sales"
                        value={d.todaySalesCount}
                        sub="receipts processed today"
                        tone="primary"
                        onClick={canSell ? () => navigate("/sales-history") : undefined}
                    />
                    <StatCard
                        className="stagger-item stagger-2"
                        icon={<DollarSign size={22} />}
                        label="Today's Revenue"
                        value={money(d.todayRevenue)}
                        sub={`inventory value ${money(d.inventoryValue)}`}
                        tone="success"
                    />
                    <StatCard
                        className="stagger-item stagger-3"
                        icon={<TrendingUp size={22} />}
                        label="Today's Profit"
                        value={money(d.todayProfit)}
                        sub={`${d.totalProducts} products · ${d.totalCustomers} customers`}
                        tone="info"
                    />
                    <StatCard
                        className="stagger-item stagger-4"
                        icon={<Package size={22} />}
                        label="Total Products"
                        value={d.totalProducts}
                        sub={`${d.totalSuppliers ?? 0} suppliers`}
                        tone="neutral"
                        onClick={canStock ? () => navigate("/products") : undefined}
                    />
                    <StatCard
                        className="stagger-item stagger-5"
                        icon={<AlertTriangle size={22} />}
                        label="Low-Stock Alerts"
                        value={d.lowStockCount}
                        sub={d.lowStockCount ? "action needed — restock" : "all stock healthy"}
                        tone={d.lowStockCount ? "danger" : "success"}
                        onClick={() => navigate("/inventory?filter=low")}
                    />
                </div>
            )}

            <div className="dashboard-grid">
                <div className="card span-2">
                    <header className="card-header">
                        <h3>Sales &amp; Profit — last 7 days</h3>
                    </header>
                    {loading ? <Skeleton rows={5} /> : <TrendChart data={d?.trend} />}
                </div>

                <LowStockWidget />
            </div>

            <div className="dashboard-grid">
                <div className="card span-2">
                    <header className="card-header">
                        <h3>
                            <ReceiptText size={17} /> Recent Transactions
                        </h3>
                        <button
                            className="btn btn-sm btn-outline"
                            onClick={() => navigate("/sales-history")}
                        >
                            View all
                        </button>
                    </header>
                    {salesLoading ? (
                        <Skeleton rows={5} />
                    ) : recentSales.length === 0 ? (
                        <p className="muted pad">No sales yet. Use the POS to record your first sale.</p>
                    ) : (
                        <ul className="recent-sales">
                            {recentSales.map((s) => (
                                <li
                                    key={s.id}
                                    onClick={() => navigate(`/sales-history?sale=${s.id}`)}
                                    role="button"
                                >
                                    <div className="rs-main">
                                        <strong>{s.receiptNumber}</strong>
                                        <span className="muted">
                                            {s.customerName || s.customer?.fullName || "Walk-in Customer"} ·{" "}
                                            {paymentMethodLabel(s.paymentMethod)} · {(s.items || []).length} item(s)
                                        </span>
                                    </div>
                                    <div className="rs-right">
                                        <strong>{money(s.finalAmount)}</strong>
                                        <span className="muted">
                                            {timeOnly(s.saleDate)} · {s.cashierName || s.cashier?.fullName || "—"}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="card">
                    <header className="card-header">
                        <h3>Quick Actions</h3>
                    </header>
                    <div className="quick-actions">
                        <button className="quick-action" onClick={() => navigate("/pos")}>
                            🛒 New Sale
                        </button>
                        <button className="quick-action" onClick={() => navigate("/products?new=1")}>
                            📦 Add Product
                        </button>
                        <button className="quick-action" onClick={() => navigate("/purchases?new=1")}>
                            🚚 Stock-In / Purchase
                        </button>
                        <button className="quick-action" onClick={() => navigate("/returns")}>
                            ↩ Process Return
                        </button>
                        <button className="quick-action" onClick={() => navigate("/customers")}>
                            👥 Customers
                        </button>
                        <button className="quick-action" onClick={() => navigate("/reports")}>
                            📊 Reports
                        </button>
                    </div>
                </div>
            </div>

            <div style={{ marginTop: "18px" }}>
                <CredentialRequestsPanel compact />
            </div>
        </div>
    );
}

export default Dashboard;
