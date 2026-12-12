import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Layouts
import AuthLayout from "./layouts/AuthLayout";
import MainLayout from "./layouts/MainLayout";

// Guards
import ProtectedRoute from "./components/ProtectedRoute";

// Pages
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Categories from "./pages/Categories";
import Inventory from "./pages/StockManagement";
import Purchases from "./pages/Purchases";
import Sales from "./pages/Sales"; // POS
import SalesHistory from "./pages/SalesHistory";
import Returns from "./pages/Returns";
import Suppliers from "./pages/Suppliers";
import Customers from "./pages/Customers";
import Reports from "./pages/Reports";
import UserManagement from "./pages/UserManagement";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";

function App() {
    return (
        <Routes>
            {/* Public authentication routes */}
            <Route element={<AuthLayout />}>
                <Route path="/login" element={<Login />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
            </Route>

            {/* Protected application routes (role-aware) */}
            <Route element={<ProtectedRoute />}>
                <Route element={<MainLayout />}>
                    <Route element={<ProtectedRoute routeKey="dashboard" />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                    </Route>

                    <Route element={<ProtectedRoute routeKey="products" />}>
                        <Route path="/products" element={<Products />} />
                    </Route>

                    <Route element={<ProtectedRoute routeKey="categories" />}>
                        <Route path="/categories" element={<Categories />} />
                    </Route>

                    <Route element={<ProtectedRoute routeKey="inventory" />}>
                        <Route path="/inventory" element={<Inventory />} />
                    </Route>

                    <Route element={<ProtectedRoute routeKey="purchases" />}>
                        <Route path="/purchases" element={<Purchases />} />
                    </Route>

                    <Route element={<ProtectedRoute routeKey="pos" />}>
                        <Route path="/pos" element={<Sales />} />
                        <Route path="/sales" element={<Sales />} />
                    </Route>

                    <Route element={<ProtectedRoute routeKey="sales-history" />}>
                        <Route path="/sales-history" element={<SalesHistory />} />
                    </Route>

                    <Route element={<ProtectedRoute routeKey="returns" />}>
                        <Route path="/returns" element={<Returns />} />
                    </Route>

                    <Route element={<ProtectedRoute routeKey="suppliers" />}>
                        <Route path="/suppliers" element={<Suppliers />} />
                    </Route>

                    <Route element={<ProtectedRoute routeKey="customers" />}>
                        <Route path="/customers" element={<Customers />} />
                    </Route>

                    <Route element={<ProtectedRoute routeKey="reports" />}>
                        <Route path="/reports" element={<Reports />} />
                    </Route>

                    <Route element={<ProtectedRoute routeKey="users" />}>
                        <Route path="/users" element={<UserManagement />} />
                    </Route>

                    <Route element={<ProtectedRoute routeKey="settings" />}>
                        <Route path="/settings" element={<Settings />} />
                    </Route>

                    <Route element={<ProtectedRoute routeKey="profile" />}>
                        <Route path="/profile" element={<Profile />} />
                    </Route>
                </Route>
            </Route>

            {/* Default route */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* Unknown page */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
    );
}

export default App;
