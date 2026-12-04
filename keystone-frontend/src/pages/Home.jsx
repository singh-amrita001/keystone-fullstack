import { useNavigate } from "react-router-dom";
import "./../styles/Home.css";

function Home() {

    const navigate = useNavigate();

    return (
        <div className="home-page">

            {/* =========================
                NAVBAR
            ========================= */}

            <nav className="home-navbar">

                <div
                    className="home-logo"
                    onClick={() => navigate("/")}
                >
                    <div className="logo-cube">
                        K
                    </div>

                    <span>
                        Keystone
                    </span>
                </div>


                <div className="nav-links">

                    <a href="#features">
                        Features
                    </a>

                    <a href="#about">
                        About
                    </a>


                    {/* SIGN IN */}

                    <button
                        type="button"
                        className="nav-login"
                        onClick={() => navigate("/signin")}
                    >
                        Sign In
                    </button>


                    {/* REGISTER */}

                    <button
                        type="button"
                        className="nav-register"
                        onClick={() => navigate("/register")}
                    >
                        Get Started
                    </button>

                </div>

            </nav>


            {/* =========================
                HERO SECTION
            ========================= */}

            <section className="hero-section">

                {/* HERO CONTENT */}

                <div className="hero-content">

                    <div className="hero-badge">
                        🚀 Enterprise Work Order Platform
                    </div>


                    <h1>
                        Manage Work.
                        <br />

                        <span>
                            Build Smarter.
                        </span>
                    </h1>


                    <p>
                        Keystone is an enterprise work order
                        management platform designed to simplify
                        operations, improve productivity and manage
                        everything from one secure platform.
                    </p>


                    {/* HERO BUTTONS */}

                    <div className="hero-buttons">

                        {/* CREATE ACCOUNT */}

                        <button
                            type="button"
                            className="primary-button"
                            onClick={() => navigate("/register")}
                        >
                            Get Started
                            <span>
                                →
                            </span>
                        </button>


                        {/* SIGN IN */}

                        <button
                            type="button"
                            className="secondary-button"
                            onClick={() => navigate("/signin")}
                        >
                            Sign In
                        </button>

                    </div>


                    {/* HERO STATS */}

                    <div className="hero-stats">

                        <div>
                            <strong>
                                24/7
                            </strong>

                            <span>
                                Management
                            </span>
                        </div>


                        <div>
                            <strong>
                                JWT
                            </strong>

                            <span>
                                Security
                            </span>
                        </div>


                        <div>
                            <strong>
                                REST
                            </strong>

                            <span>
                                APIs
                            </span>
                        </div>

                    </div>

                </div>


                {/* =========================
                    3D VISUAL
                ========================= */}

                <div className="hero-visual">

                    <div className="glow"></div>

                    <div className="orbit orbit-one"></div>

                    <div className="orbit orbit-two"></div>


                    {/* 3D CUBE */}

                    <div className="cube-wrapper">

                        <div className="cube">

                            <div className="cube-face front">
                                K
                            </div>

                            <div className="cube-face back">
                                E
                            </div>

                            <div className="cube-face right">
                                Y
                            </div>

                            <div className="cube-face left">
                                S
                            </div>

                            <div className="cube-face top">
                                T
                            </div>

                            <div className="cube-face bottom">
                                O
                            </div>

                        </div>

                    </div>


                    {/* FLOATING CARD 1 */}

                    <div className="floating-card card-one">

                        <div className="card-icon">
                            ✓
                        </div>

                        <div>
                            <strong>
                                Work Order
                            </strong>

                            <span>
                                Completed
                            </span>
                        </div>

                    </div>


                    {/* FLOATING CARD 2 */}

                    <div className="floating-card card-two">

                        <div className="card-icon blue">
                            ⚡
                        </div>

                        <div>
                            <strong>
                                Real Time
                            </strong>

                            <span>
                                Monitoring
                            </span>
                        </div>

                    </div>


                    {/* FLOATING CARD 3 */}

                    <div className="floating-card card-three">

                        <div className="card-icon purple">
                            🔐
                        </div>

                        <div>
                            <strong>
                                Secure
                            </strong>

                            <span>
                                JWT Auth
                            </span>
                        </div>

                    </div>

                </div>

            </section>


            {/* =========================
                FEATURES
            ========================= */}

            <section
                className="features-section"
                id="features"
            >

                <div className="section-heading">

                    <span>
                        POWERFUL FEATURES
                    </span>

                    <h2>
                        Everything you need
                        <br />
                        to manage operations.
                    </h2>

                    <p>
                        A secure and scalable platform built
                        for modern enterprise workflows.
                    </p>

                </div>


                <div className="feature-grid">


                    {/* FEATURE 1 */}

                    <div className="feature-card">

                        <div className="feature-icon">
                            ⚡
                        </div>

                        <h3>
                            Smart Work Orders
                        </h3>

                        <p>
                            Create, assign and track work orders
                            efficiently from one centralized system.
                        </p>

                    </div>


                    {/* FEATURE 2 */}

                    <div className="feature-card">

                        <div className="feature-icon">
                            🔐
                        </div>

                        <h3>
                            Secure Authentication
                        </h3>

                        <p>
                            Protect your enterprise application
                            with JWT-based secure authentication.
                        </p>

                    </div>


                    {/* FEATURE 3 */}

                    <div className="feature-card">

                        <div className="feature-icon">
                            📊
                        </div>

                        <h3>
                            Real-Time Management
                        </h3>

                        <p>
                            Monitor work orders, users and
                            operations with a clean centralized
                            dashboard.
                        </p>

                    </div>

                </div>

            </section>


            {/* =========================
                CTA
            ========================= */}

            <section
                className="cta-section"
                id="about"
            >

                <div className="cta-card">

                    <div>

                        <span>
                            READY TO GET STARTED?
                        </span>

                        <h2>
                            Take control of your
                            <br />
                            work management.
                        </h2>

                    </div>


                    <button
                        type="button"
                        onClick={() => navigate("/register")}
                    >
                        Create Account →
                    </button>

                </div>

            </section>


            {/* =========================
                FOOTER
            ========================= */}

            <footer>

                <div className="footer-logo">
                    Keystone
                </div>

                <p>
                    Enterprise Work Order Management Platform
                </p>

                <span>
                    © 2026 Keystone. All rights reserved.
                </span>

            </footer>

        </div>
    );
}

export default Home;