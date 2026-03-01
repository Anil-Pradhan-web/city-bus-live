import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./LandingPage.css";
import { login, register } from "../api/auth";
import toast from "../utils/toast";

const LandingPage = () => {
    const [isRegister, setIsRegister] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // If already logged in, redirect to dashboard
    useEffect(() => {
        if (localStorage.getItem("accessToken")) {
            navigate("/dashboard");
        }
    }, [navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (isRegister) {
                await register(username, email, password);
                toast.success("Registration successful! Please login.");
                setIsRegister(false); // Switch to login mode
            } else {
                await login(username, password);
                toast.success("Welcome back! 🚌");
                navigate("/dashboard");
            }
        } catch (err) {
            const errorMsg = isRegister ? "Registration failed. Try again." : "Invalid credentials. Please try again.";
            toast.error(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    const scrollToFeatures = () => {
        document.getElementById('features').scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="landing-page-wrapper">
            {/* HERO SECTION */}
            <div className="landing-container">
                <div className="landing-content">
                    <h1 className="landing-title">
                        <span className="city-text">City</span>
                        <span className="bus-text">Bus</span>
                        <span className="live-text">Live 🔴</span>
                    </h1>
                    <p className="landing-subtitle">The Intelligent Urban Transit System</p>
                    <p className="landing-description">
                        Navigate your city with precision. Real-time updates, smart trip planning, and seamless schedules at your fingertips.
                    </p>

                    <button className="learn-more-btn" onClick={scrollToFeatures}>
                        Explore Features 👇
                    </button>
                </div>

                {/* LOGIN / AUTH CARD */}
                <div className="landing-auth-wrapper">
                    <h2 className="auth-header">{isRegister ? "Join the Network" : "Welcome Back"}</h2>
                    <form className="landing-login-form" onSubmit={handleSubmit}>
                        <div className="input-group-landing">
                            <span className="input-icon">👤</span>
                            <input
                                type="text"
                                placeholder="Username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>

                        {isRegister && (
                            <div className="input-group-landing">
                                <span className="input-icon">📧</span>
                                <input
                                    type="email"
                                    placeholder="Email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        )}

                        <div className="input-group-landing">
                            <span className="input-icon">🔒</span>
                            <input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button type="submit" disabled={loading} className="login-submit-btn">
                            {loading ? "Processing..." : (isRegister ? "Create Account" : "Access Dashboard")}
                        </button>
                    </form>

                    <div className="auth-footer">
                        {isRegister ? (
                            <p>Already have an account? <button className="text-btn" onClick={() => setIsRegister(false)}>Login</button></p>
                        ) : (
                            <p>New here? <button className="text-btn" onClick={() => setIsRegister(true)}>Create Account</button></p>
                        )}
                    </div>
                </div>

                <div className="bus-animation">🚌 💨</div>
            </div>

            {/* FEATURES SECTION */}
            <section id="features" className="features-section">
                <h2 className="section-title">Why CityBus Live?</h2>
                <div className="features-grid">
                    <div className="feature-card">
                        <div className="feature-icon">🛰️</div>
                        <h3>Real-Time Tracking</h3>
                        <p>Know exactly where your bus is. No more guessing, no more waiting in uncertainty.</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">🧠</div>
                        <h3>Smart Trip Planner</h3>
                        <p>Find the best route from A to B, including direct buses and intelligent transfers.</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">📅</div>
                        <h3>Digital Schedules</h3>
                        <p>Access up-to-date time tables for all major city routes instantly.</p>
                    </div>
                </div>
            </section>

            {/* ABOUT APP SECTION */}
            <section className="about-app-section">
                <div className="about-content">
                    <h2>About The App</h2>
                    <p>
                        CityBus Live was designed to solve the chaos of modern urban commuting.
                        By leveraging real-time data and advanced routing algorithms, we bridge the gap between
                        commuters and public transport. Our goal is to make public transit the most reliable option for everyone.
                    </p>
                </div>
            </section>

            {/* ABOUT CREATOR SECTION (FOOTER) */}
            <footer className="creator-footer">
                <div className="footer-content">
                    <div className="creator-info">
                        <h3>Meet the Creator</h3>
                        <p>Built with ❤️ and ☕ by <strong>Anil</strong>.</p>
                        <p>Full Stack Developer | Tech Enthusiast | Urban Solver</p>
                        <div className="social-links">
                            <a href="https://github.com/Anil-Pradhan-web" target="_blank" rel="noopener noreferrer">😺 GitHub</a>
                            <a href="https://www.linkedin.com/in/anil-pradhan543/" target="_blank" rel="noopener noreferrer">💼 LinkedIn</a>
                        </div>
                    </div>
                    <div className="app-meta">
                        <p>© 2026 CityBus Live. All rights reserved.</p>
                        <p>Version 2.0.0 (NextGen)</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
