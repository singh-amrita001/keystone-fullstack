
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register } from "../services/authService";
import "../styles/Register.css";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      const response = await register(
        name.trim(),
        email.trim(),
        password
      );

      console.log("REGISTER SUCCESS:", response);

      setSuccess("Account created successfully!");

      setTimeout(() => {
        navigate("/signin");
      }, 1500);
    } catch (err) {
      console.error("REGISTER ERROR:", err);

      if (err.response) {
        setError(
          err.response.data?.message ||
            "Registration failed"
        );
      } else {
        setError("Unable to connect to server");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      {/* BACK TO HOME */}
      <button
        type="button"
        className="back-home"
        onClick={() => navigate("/")}
      >
        <span>←</span>
        Back to Home
      </button>

      {/* ANIMATED BACKGROUND */}
      <div className="register-bg">
        <div className="bg-orb orb-one"></div>
        <div className="bg-orb orb-two"></div>
        <div className="bg-orb orb-three"></div>
        <div className="grid-lines"></div>
        <div className="floating-cube cube-one"></div>
        <div className="floating-cube cube-two"></div>
        <div className="floating-cube cube-three"></div>
      </div>

      {/* LEFT BRAND SECTION */}
      <div className="register-brand">
        <div className="register-brand-content">
          <div className="register-logo">
            <div className="register-logo-ring ring-one"></div>
            <div className="register-logo-ring ring-two"></div>
            <div className="register-logo-glow"></div>
            <div className="register-logo-inner">K</div>
          </div>

          <div className="brand-eyebrow">
            ENTERPRISE WORK MANAGEMENT
          </div>

          <h1>
            Join <span>Keystone</span>
          </h1>

          <p>
            Create your account and manage enterprise work
            orders with a powerful and secure platform.
          </p>

          <div className="register-features">
            <div className="feature-item">
              <span className="feature-icon">✓</span>
              <span>Smart Work Order Management</span>
            </div>

            <div className="feature-item">
              <span className="feature-icon">✓</span>
              <span>Secure JWT Authentication</span>
            </div>

            <div className="feature-item">
              <span className="feature-icon">✓</span>
              <span>Real-Time Enterprise Management</span>
            </div>

            <div className="feature-item">
              <span className="feature-icon">✓</span>
              <span>Powerful Analytics Dashboard</span>
            </div>
          </div>

          {/* DECORATIVE STATS */}
          <div className="brand-stats">
            <div className="brand-stat">
              <strong>24/7</strong>
              <span>Availability</span>
            </div>

            <div className="stat-divider"></div>

            <div className="brand-stat">
              <strong>JWT</strong>
              <span>Security</span>
            </div>

            <div className="stat-divider"></div>

            <div className="brand-stat">
              <strong>API</strong>
              <span>Powered</span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT FORM SECTION */}
      <div className="register-form-section">
        <div className="register-card">
          <div className="card-glow"></div>

          <div className="register-card-logo">
            <span>K</span>
          </div>

          <div className="register-card-header">
            <div className="card-eyebrow">
              CREATE ACCOUNT
            </div>

            <h2>Create Account</h2>

            <p className="register-subtitle">
              Start managing your enterprise work orders today.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* NAME */}
            <div className="register-input-group">
              <label htmlFor="register-name">
                Full Name
              </label>

              <div className="input-wrapper">
                <span className="input-icon">👤</span>

                <input
                  id="register-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* EMAIL */}
            <div className="register-input-group">
              <label htmlFor="register-email">
                Email Address
              </label>

              <div className="input-wrapper">
                <span className="input-icon">✉</span>

                <input
                  id="register-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="register-input-group">
              <label htmlFor="register-password">
                Password
              </label>

              <div className="input-wrapper">
                <span className="input-icon">🔒</span>

                <input
                  id="register-password"
                  type="password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="register-input-group">
              <label htmlFor="confirm-password">
                Confirm Password
              </label>

              <div className="input-wrapper">
                <span className="input-icon">🔐</span>

                <input
                  id="confirm-password"
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  minLength={6}
                  required
                />
              </div>
            </div>

            {/* ERROR */}
            {error && (
              <div className="register-error" role="alert">
                <span>!</span>
                {error}
              </div>
            )}

            {/* SUCCESS */}
            {success && (
              <div
                className="register-success"
                role="status"
              >
                <span>✓</span>
                {success}
              </div>
            )}

            {/* REGISTER BUTTON */}
            <button
              type="submit"
              className="register-button"
              disabled={loading}
            >
              <span>
                {loading
                  ? "Creating Account..."
                  : "Create Account"}
              </span>

              {!loading && (
                <span className="button-arrow">→</span>
              )}
            </button>
          </form>

          {/* LOGIN */}
          <div className="register-login">
            <span>Already have an account?</span>

            <button
              type="button"
              onClick={() => navigate("/signin")}
            >
              Sign In
            </button>
          </div>

          {/* SECURITY FOOTER */}
          <div className="register-security">
            <span className="security-dot"></span>
            Secured with JWT authentication
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
