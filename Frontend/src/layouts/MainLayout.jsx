import React, { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

function MainLayout() {
    const location = useLocation();
    const [desktopCollapsed, setDesktopCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [, setCurrencyTick] = useState(0);

    useEffect(() => {
        const onCurrency = () => setCurrencyTick((t) => t + 1);
        window.addEventListener("sbisms:currency", onCurrency);
        window.addEventListener("storage", onCurrency);
        return () => {
            window.removeEventListener("sbisms:currency", onCurrency);
            window.removeEventListener("storage", onCurrency);
        };
    }, []);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [location.pathname]);

    useEffect(() => {
        const onResize = () => {
            if (window.innerWidth > 1024) setMobileOpen(false);
        };
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);

    const isMobile = () => window.innerWidth <= 1024;

    const toggle = () => {
        if (isMobile()) {
            setMobileOpen((v) => !v);
        } else {
            setDesktopCollapsed((v) => !v);
        }
    };

    const closeMobile = () => setMobileOpen(false);

    return (
        <div className="main-layout">
            <Navbar onToggleSidebar={toggle} />

            <div className="main-container">
                {/* Mobile overlay backdrop */}
                <div
                    className={`sidebar-backdrop${mobileOpen ? " show" : ""}`}
                    onClick={closeMobile}
                />

                {/* Sidebar: off-canvas drawer on mobile, collapsible rail on desktop */}
                <div
                    className={`sidebar-slot${isMobile() ? (mobileOpen ? " open" : "") : desktopCollapsed ? " collapsed" : ""}`}
                >
                    <Sidebar
                        collapsed={!isMobile() && desktopCollapsed}
                        onClose={closeMobile}
                    />
                </div>

                <main className="main-content">
                    <div key={location.pathname} className="page-transition-shell">
                        <Outlet />
                    </div>
                </main>
            </div>

            <Footer />
        </div>
    );
}

export default MainLayout;
