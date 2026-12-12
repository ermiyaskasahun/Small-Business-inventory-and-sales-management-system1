import React, { useState } from "react";
import { Link } from "react-router-dom";
import Tilt3D from "../components/Tilt3D";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [sent, setSent] = useState(false);

    return (
        <div className="login-page centered">
            <div className="login-bg-stage" aria-hidden="true">
                <div className="login-orb login-orb-1" />
                <div className="login-orb login-orb-2" />
                <div className="login-grid-floor" />
            </div>

            <Tilt3D className="login-card-tilt full" maxTilt={5} scale={1.01}>
                <div className="login-card full">
                    <h3>Reset your password</h3>
                    <p className="muted">
                        Enter your account email. An administrator (Owner) can
                        also reset your password from User Management.
                    </p>

                    {sent ? (
                        <div className="alert alert-success">
                            If that email exists, a reset link has been sent.
                        </div>
                    ) : (
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                setSent(true);
                            }}
                        >
                            <label>
                                Email
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </label>
                            <button className="btn btn-primary btn-block" type="submit">
                                Send reset link
                            </button>
                        </form>
                    )}

                    <Link to="/login" className="login-footer-link">
                        ← Back to sign in
                    </Link>
                </div>
            </Tilt3D>
        </div>
    );
}

export default ForgotPassword;
