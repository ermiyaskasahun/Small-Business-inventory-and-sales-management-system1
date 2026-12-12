import React from "react";
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Package,
    Tags,
    Warehouse,
    ShoppingCart,
    Receipt,
    Undo2,
    History,
    Truck,
    Users,
    BarChart3,
    UserCog,
    UserCircle,
    Settings,
    Boxes
} from "lucide-react";
import useAuth from "../hooks/useAuth";
import { ROUTE_ACCESS } from "../utils/permissions";

const NAV = [
    { to: "/dashboard", key: "dashboard", label: "Dashboard", icon: LayoutDashboard, group: "Overview" },
    { to: "/products", key: "products", label: "Products", icon: Package, group: "Catalog" },
    { to: "/categories", key: "categories", label: "Categories", icon: Tags, group: "Catalog" },
    { to: "/inventory", key: "inventory", label: "Inventory & Stock", icon: Warehouse, group: "Inventory" },
    { to: "/purchases", key: "purchases", label: "Purchases (Stock-In)", icon: Boxes, group: "Inventory" },
    { to: "/pos", key: "pos", label: "POS / New Sale", icon: ShoppingCart, group: "Sales" },
    { to: "/sales-history", key: "sales-history", label: "Sales History", icon: History, group: "Sales" },
    { to: "/returns", key: "returns", label: "Sales Returns", icon: Undo2, group: "Sales" },
    { to: "/suppliers", key: "suppliers", label: "Suppliers", icon: Truck, group: "Directory" },
    { to: "/customers", key: "customers", label: "Customers", icon: Users, group: "Directory" },
    { to: "/reports", key: "reports", label: "Reports", icon: BarChart3, group: "Insights" },
    { to: "/users", key: "users", label: "User Management", icon: UserCog, group: "Administration" },
    { to: "/settings", key: "settings", label: "Settings", icon: Settings, group: "Administration" },
    { to: "/profile", key: "profile", label: "Profile & Account", icon: UserCircle, group: "Administration" }
];

function Sidebar({ collapsed, onClose }) {
    const { canAccessRoute } = useAuth();

    const items = NAV.filter((item) => canAccessRoute(item.key));
    const groups = [...new Set(items.map((i) => i.group))];

    return (
        <aside className={`sidebar${collapsed ? " collapsed" : ""}`}>
            <div className="sidebar-brand">
                <div className="brand-logo">SB</div>
                <div className="brand-text">
                    <strong>SBISMS</strong>
                </div>
                <button className="sidebar-close icon-btn" onClick={onClose} aria-label="Close menu">
                    ✕
                </button>
            </div>

            <nav className="sidebar-nav">
                {groups.map((group) => (
                    <div key={group} className="nav-group">
                        <span className="nav-group-label">{group}</span>
                        {items
                            .filter((i) => i.group === group)
                            .map(({ to, label, icon: Icon }) => (
                                <NavLink
                                    key={to}
                                    to={to}
                                    onClick={onClose}
                                    title={label}
                                    className={({ isActive }) =>
                                        isActive ? "nav-link active" : "nav-link"
                                    }
                                >
                                    <Icon size={18} />
                                    <span>{label}</span>
                                </NavLink>
                            ))}
                    </div>
                ))}
            </nav>

            <div className="sidebar-footer">
                <Receipt size={16} />
                <span>Point of Sale ready</span>
            </div>
        </aside>
    );
}

export default Sidebar;
