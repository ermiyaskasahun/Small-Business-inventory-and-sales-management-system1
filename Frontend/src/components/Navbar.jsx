import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Menu, Bell, ScanBarcode, LogOut, UserCircle, Search, Wifi, WifiOff } from "lucide-react";
import useAuth from "../hooks/useAuth";
import RoleBadge from "./RoleBadge";
import stockService from "../services/stockService";
import api from "../services/api";

const PAGE_TITLES = {
    "/dashboard": { title: "Dashboard", sub: "Business overview at a glance" },
    "/products": { title: "Products & Catalog", sub: "Register products, pricing, barcodes and stock thresholds" },
    "/categories": { title: "Categories", sub: "Organize your product catalog" },
    "/inventory": { title: "Inventory & Stock", sub: "Stock-In, Stock-Out, adjustments and movement history" },
    "/purchases": { title: "Purchases (Stock-In)", sub: "Record supplier deliveries and receiving" },
    "/pos": { title: "Point of Sale", sub: "Fast cashier checkout" },
    "/sales-history": { title: "Sales History", sub: "Receipts, transactions and drill-down" },
    "/returns": { title: "Sales Returns", sub: "Look up receipts and process returns" },
    "/suppliers": { title: "Suppliers", sub: "Supplier directory and purchase history" },
    "/customers": { title: "Customers", sub: "Customer directory and purchase history" },
    "/reports": { title: "Reports", sub: "Daily, weekly and monthly sales & profit" },
    "/users": { title: "User & Role Management", sub: "Accounts, roles and the permission matrix" },
    "/settings": { title: "Settings", sub: "Application preferences" },
    "/profile": { title: "My Profile", sub: "Your account details" }
};

function Navbar({ onToggleSidebar }) {
    const location = useLocation();
    const navigate = useNavigate();
    const { fullName, role, logout } = useAuth();

    const meta =
        PAGE_TITLES[location.pathname] || { title: "SBISMS", sub: "Small Business Inventory & Sales Management" };

    // Low-stock alert badge count
    const [lowStockCount, setLowStockCount] = useState(0);
    // Backend live indicator
    const [isLive, setIsLive] = useState(null); // null = checking

    const canViewStockAlerts = role === "OWNER" || role === "INVENTORY_MANAGER";
    const canSell = role === "OWNER" || role === "CASHIER";

    useEffect(() => {
        let alive = true;
        // Ping the backend with a lightweight health check
        api.get("/categories")
            .then(() => alive && setIsLive(true))
            .catch(() => alive && setIsLive(false));
        if (canViewStockAlerts) {
            stockService
                .getLowStock()
                .then((res) => alive && setLowStockCount((res.data || []).length))
                .catch(() => {});
        } else {
            setLowStockCount(0);
        }
        return () => { alive = false; };
    }, [location.pathname, canViewStockAlerts]);

    // Quick global product search
    const [query, setQuery] = useState("");
    const searchRef = useRef(null);

    useEffect(() => {
        const onKey = (e) => {
            // Alt+K or "/" opens quick search
            if ((e.altKey && e.key.toLowerCase() === "k") || (e.key === "/" && document.activeElement?.tagName !== "INPUT")) {
                e.preventDefault();
                searchRef.current?.focus();
            }
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, []);

    const goToPos = () => navigate("/pos");

    return (
        <header className="navbar">
            <div className="navbar-left">
                <button className="icon-btn menu-toggle" onClick={onToggleSidebar} aria-label="Toggle menu">
                    <Menu size={20} />
                </button>
                <div className="page-title">
                    <h1>{meta.title}</h1>
                    <span>{meta.sub}</span>
                </div>
            </div>

            <div className="navbar-center">
                <div className="navbar-search" ref={searchRef}>
                    <Search size={15} />
                    <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && query.trim()) {
                                navigate(`/products?q=${encodeURIComponent(query.trim())}`);
                                setQuery("");
                            }
                        }}
                        placeholder="Search products… (Alt+K)"
                        aria-label="Search products"
                    />
                </div>
                {canSell && (
                    <button
                        className="icon-btn barcode-trigger"
                        onClick={goToPos}
                        title="Barcode scan mode — opens POS"
                        aria-label="Barcode scan"
                    >
                        <ScanBarcode size={19} />
                    </button>
                )}
            </div>

            <div className="navbar-right">
                {/* Live / Demo mode indicator */}
                <span
                    className={`live-badge ${isLive === true ? "live" : isLive === false ? "demo" : "checking"}`}
                    title={isLive === true ? "Connected to MySQL backend" : isLive === false ? "Demo mode — backend offline" : "Checking backend…"}
                >
                    {isLive === true  ? <><Wifi size={12} /> Live</> :
                     isLive === false ? <><WifiOff size={12} /> Demo</> :
                     "…"}
                </span>
                {canViewStockAlerts && (
                    <button
                        className="icon-btn alert-btn"
                        onClick={() => navigate("/inventory?filter=low")}
                        title={`${lowStockCount} low-stock products`}
                        aria-label="Low stock alerts"
                    >
                        <Bell size={19} />
                        {lowStockCount > 0 && <span className="alert-badge">{lowStockCount}</span>}
                    </button>
                )}

                <div
                    className="navbar-user"
                    onClick={() => navigate("/profile")}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && navigate("/profile")}
                    title="Open Profile & Account Settings"
                    style={{ cursor: "pointer" }}
                >
                    <UserCircle size={30} />
                    <div className="user-meta">
                        <strong>{fullName}</strong>
                        <RoleBadge role={role} />
                    </div>
                </div>

                <button className="icon-btn logout-btn" onClick={logout} title="Logout" aria-label="Logout">
                    <LogOut size={19} />
                </button>
            </div>
        </header>
    );
}

export default Navbar;
