import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Store, Lock, ScanBarcode, TrendingUp } from "lucide-react";
import useAuth from "../hooks/useAuth";
import Tilt3D from "../components/Tilt3D";

function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [heroTilt, setHeroTilt] = useState({ rx: 8, ry: -12 });

    const { login, loading } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setBusy(true);
        try {
            await login(username, password);
            navigate("/dashboard");
        } catch (err) {
            setError(err.message || "Login failed. Please try again.");
        } finally {
            setBusy(false);
        }
    };

    const handleHeroMove = (e) => {
        if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        setHeroTilt({
            rx: +(8 + (0.5 - py) * 12).toFixed(2),
            ry: +(-12 + (px - 0.5) * 16).toFixed(2)
        });
    };

    return (
        <div className="login-page" onMouseMove={handleHeroMove}>
            {/* Ambient 3D backdrop */}
            <div className="login-bg-stage" aria-hidden="true">
                <div className="login-orb login-orb-1" />
                <div className="login-orb login-orb-2" />
                <div className="login-orb login-orb-3" />
                <div className="login-grid-floor" />
            </div>

            {/* Brand / 3D Isometric Showcase side */}
            <section className="login-hero">
                <div className="hero-inner">
                    <div className="hero-brand">
                        <div className="hero-logo-3d">
                            <Store size={28} />
                        </div>
                        <div>
                            <h1>SBISMS</h1>
                            <p>Small Business Inventory &amp; Sales</p>
                        </div>
                    </div>
                    <h2>Modern Inventory &amp; POS Command Center</h2>
                    <p className="hero-sub">
                        One system for retailers, wholesalers, pharmacies and
                        electronics shops — inventory, point of sale, suppliers,
                        customers, returns and profit analytics.
                    </p>

                    {/* Layered 3D Isometric Preview */}
                    <div className="hero-3d-scene" aria-hidden="true">
                        <div
                            className="hero-3d-rig"
                            style={{
                                "--hero-rx": `${heroTilt.rx}deg`,
                                "--hero-ry": `${heroTilt.ry}deg`
                            }}
                        >
                            <div className="iso-card iso-main">
                                <div className="iso-main-head">
                                    <span>Today&apos;s Revenue</span>
                                    <span className="iso-live-pill">
                                        <i className="iso-live-dot" /> Live POS
                                    </span>
                                </div>
                                <div className="iso-metric-row">
                                    <strong>$4,820.00</strong>
                                    <span>
                                        <TrendingUp size={13} style={{ verticalAlign: "-2px" }} /> +18.4%
                                    </span>
                                </div>
                                <div className="iso-bars">
                                    <span style={{ height: "45%" }} />
                                    <span style={{ height: "68%" }} />
                                    <span style={{ height: "52%" }} />
                                    <span style={{ height: "85%" }} />
                                    <span style={{ height: "72%" }} />
                                    <span style={{ height: "96%" }} />
                                    <span style={{ height: "88%" }} />
                                </div>
                            </div>

                            <div className="iso-card iso-float-stock">
                                <strong>Stock Sync Active</strong>
                                <span>Real-time reorder alerts</span>
                            </div>

                            <div className="iso-card iso-float-pos">
                                <ScanBarcode size={20} color="#4f46e5" />
                                <div>
                                    <strong>Instant Barcode POS</strong>
                                    <span>Receipt &amp; returns ready</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <ul className="hero-points">
                        <li>📦 Real-time stock &amp; alerts</li>
                        <li>🧾 Barcode POS &amp; receipts</li>
                        <li>📊 Daily &amp; monthly profit</li>
                        <li>👥 Role-based access control</li>
                    </ul>
                </div>
            </section>

            {/* 3D Tilt Login card side */}
            <section className="login-panel">
                <Tilt3D className="login-card-tilt" maxTilt={5.5} scale={1.01}>
                    <div className="login-card">
                        <h3>Welcome back</h3>
                        <p className="muted">Sign in to manage your business.</p>

                        {error && <div className="alert alert-error">{error}</div>}

                        <form onSubmit={handleSubmit}>
                            <label htmlFor="username">Username</label>
                            <input
                                id="username"
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Enter your username"
                                autoComplete="username"
                                required
                                autoFocus
                            />

                            <label htmlFor="password">Password</label>
                            <div className="password-wrap">
                                <input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                    required
                                />
                                <Lock size={15} className="input-icon" />
                            </div>

                            <button
                                className="btn btn-primary btn-block"
                                type="submit"
                                disabled={busy || loading}
                            >
                                {busy || loading ? "Signing in…" : "Sign In"}
                            </button>
                        </form>

                        <Link to="/forgot-password" className="login-footer-link">
                            Forgot password?
                        </Link>
                    </div>
                </Tilt3D>
            </section>
        </div>
    );
}

export default Login;
