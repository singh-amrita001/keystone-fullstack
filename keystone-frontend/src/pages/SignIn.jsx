import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../services/authService";
import "../styles/SignIn.css";

function SignIn() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await login(email, password);

            console.log("SIGN IN SUCCESS:", response);

            // =====================================================
            // GET JWT TOKEN
            // =====================================================

            const token =
                response?.token ||
                response?.accessToken ||
                response?.jwt;

            if (!token) {
                console.error(
                    "JWT token not found in login response:",
                    response
                );

                setError(
                    "Login successful, but JWT token was not received."
                );

                return;
            }

            // =====================================================
            // SAVE LOGIN INFORMATION
            // =====================================================

            localStorage.setItem("token", token);

            localStorage.setItem(
                "email",
                response?.email || email.trim().toLowerCase()
            );

            localStorage.setItem(
                "name",
                response?.name || ""
            );

            localStorage.setItem(
                "role",
                response?.role || "USER"
            );

            if (response?.profilePic) {
                localStorage.setItem(
                    "profilePic",
                    response.profilePic
                );
            }

            console.log(
                "Saved token:",
                localStorage.getItem("token") ? "YES" : "NO"
            );

            console.log(
                "Saved user email:",
                localStorage.getItem("email")
            );

            console.log(
                "Saved user role:",
                localStorage.getItem("role")
            );

            // =====================================================
            // NAVIGATE TO DASHBOARD
            // =====================================================

            navigate("/dashboard");

        } catch (err) {
            console.error("SIGN IN ERROR:", err);

            if (err.response) {
                setError(
                    err.response.data?.message ||
                    "Invalid email or password"
                );
            } else {
                setError("Unable to connect to server");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="signin-page">

            {/* Animated background */}
            <div className="signin-background">
                <div className="signin-orb orb-one"></div>
                <div className="signin-orb orb-two"></div>
                <div className="signin-orb orb-three"></div>

                <div className="floating-cube cube-one"></div>
                <div className="floating-cube cube-two"></div>
                <div className="floating-cube cube-three"></div>

                <div className="grid-overlay"></div>
            </div>

            {/* Back button */}
            <button
                type="button"
                className="back-home"
                onClick={() => navigate("/")}
            >
                ← Back to Home
            </button>

            {/* Left branding */}
            <section className="signin-brand">
                <div className="brand-3d">

                    <div className="brand-logo-3d">
                        <span>K</span>
                    </div>

                    <h1>Keystone</h1>

                    <p>
                        Enterprise Work Order
                        <br />
                        Management Platform
                    </p>

                    <div className="signin-features">

                        <div className="feature-card">
                            <span>01</span>

                            <div>
                                <strong>
                                    Smart Work Orders
                                </strong>

                                <small>
                                    Manage every operation efficiently.
                                </small>
                            </div>
                        </div>

                        <div className="feature-card">
                            <span>02</span>

                            <div>
                                <strong>
                                    Secure Authentication
                                </strong>

                                <small>
                                    Protected with JWT security.
                                </small>
                            </div>
                        </div>

                        <div className="feature-card">
                            <span>03</span>

                            <div>
                                <strong>
                                    Real-Time Management
                                </strong>

                                <small>
                                    Monitor your business operations.
                                </small>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* Login section */}
            <section className="signin-form-section">

                <div className="signin-card">

                    <div className="signin-card-glow"></div>

                    <div className="signin-card-content">

                        <div className="signin-card-logo">
                            K
                        </div>

                        <div className="signin-heading">

                            <span>
                                WELCOME BACK
                            </span>

                            <h2>
                                Sign in
                            </h2>

                            <p>
                                Access your Keystone workspace
                            </p>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="input-group">

                                <label htmlFor="email">
                                    Email Address
                                </label>

                                <div className="input-wrapper">

                                    <span className="input-icon">
                                        @
                                    </span>

                                    <input
                                        id="email"
                                        type="email"
                                        placeholder="Enter your email"
                                        value={email}
                                        onChange={(e) =>
                                            setEmail(e.target.value)
                                        }
                                        required
                                    />

                                </div>
                            </div>

                            <div className="input-group">

                                <label htmlFor="password">
                                    Password
                                </label>

                                <div className="input-wrapper">

                                    <span className="input-icon">
                                        •••
                                    </span>

                                    <input
                                        id="password"
                                        type="password"
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(e.target.value)
                                        }
                                        required
                                    />

                                </div>
                            </div>

                            {error && (
                                <div className="signin-error">

                                    <span>
                                        !
                                    </span>

                                    {error}

                                </div>
                            )}

                            <button
                                type="submit"
                                className="signin-button"
                                disabled={loading}
                            >

                                <span>
                                    {loading
                                        ? "Signing In..."
                                        : "Sign In"
                                    }
                                </span>

                                {!loading && (
                                    <span className="button-arrow">
                                        →
                                    </span>
                                )}

                            </button>

                        </form>

                        <div className="signin-register">

                            <span>
                                Don't have an account?
                            </span>

                            <button
                                type="button"
                                onClick={() =>
                                    navigate("/register")
                                }
                            >
                                Create Account
                            </button>

                        </div>

                        <div className="secure-text">

                            <span className="secure-dot"></span>

                            Secure Keystone Authentication

                        </div>

                    </div>
                </div>

            </section>

        </div>
    );
}

export default SignIn;

