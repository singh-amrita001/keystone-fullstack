import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { useTheme } from "../context/useTheme";

import "../styles/Settings.css";

function Settings() {
    // =====================================================
    // THEME + NOTIFICATION SETTINGS
    // =====================================================

    const {
        darkMode,
        setDarkMode,
        emailNotifications,
        setEmailNotifications,
        systemNotifications,
        setSystemNotifications,
        resetSettings,
    } = useTheme();

    // =====================================================
    // PASSWORD STATES
    // =====================================================

    const [currentPassword, setCurrentPassword] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showCurrentPassword, setShowCurrentPassword] =
        useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    const [passwordError, setPasswordError] = useState("");
    const [passwordSuccess, setPasswordSuccess] = useState("");
    const [passwordLoading, setPasswordLoading] = useState(false);

    // =====================================================
    // LOAD NOTIFICATION PREFERENCES
    // =====================================================

    useEffect(() => {
        const loadNotificationPreferences = async () => {
            const email = localStorage.getItem("userEmail");
            const token = localStorage.getItem("token");

            if (!email || !token) {
                console.warn(
                    "User email or JWT token not found."
                );
                return;
            }

            try {
                const url =
                    `https://keystone-backend-afjc.onrender.com/api/users/notification-preferences/${encodeURIComponent(email)}`;

                const response = await fetch(url, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (!response.ok) {
                    console.error(
                        "Failed to load notification preferences:",
                        response.status
                    );
                    return;
                }

                const data = await response.json();

                setEmailNotifications(
                    data.emailNotifications
                );

                setSystemNotifications(
                    data.systemNotifications
                );
            } catch (error) {
                console.error(
                    "Error loading notification preferences:",
                    error
                );
            }
        };

        loadNotificationPreferences();
    }, [
        setEmailNotifications,
        setSystemNotifications,
    ]);

    // =====================================================
    // UPDATE NOTIFICATION PREFERENCES
    // =====================================================

    const updateNotificationPreferences = async (
        emailValue,
        systemValue
    ) => {
        const email = localStorage.getItem("userEmail");
        const token = localStorage.getItem("token");

        if (!email || !token) {
            alert(
                "Your session is missing or expired. Please sign in again."
            );
            return false;
        }

        const url =
            `https://keystone-backend-afjc.onrender.com/api/users/notification-preferences/${encodeURIComponent(email)}`;

        try {
            const response = await fetch(url, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    emailNotifications: emailValue,
                    systemNotifications: systemValue,
                }),
            });

            if (response.status === 401) {
                alert(
                    "Your login session is invalid. Please sign in again."
                );
                return false;
            }

            if (response.status === 403) {
                alert(
                    "You are not authorized to update notification preferences."
                );
                return false;
            }

            if (!response.ok) {
                const errorText = await response.text();

                console.error(
                    "Notification API error:",
                    response.status,
                    errorText
                );

                alert(
                    "Failed to update notification preferences."
                );
                return false;
            }

            return true;
        } catch (error) {
            console.error(
                "Failed to update notification preferences:",
                error
            );

            alert(
                "Unable to update notification preferences."
            );
            return false;
        }
    };

    // =====================================================
    // EMAIL NOTIFICATION
    // =====================================================

    const handleEmailNotificationChange = async (e) => {
        const newValue = e.target.checked;
        const previousValue = emailNotifications;

        setEmailNotifications(newValue);

        const success = await updateNotificationPreferences(
            newValue,
            systemNotifications
        );

        if (!success) {
            setEmailNotifications(previousValue);
        }
    };

    // =====================================================
    // SYSTEM NOTIFICATION
    // =====================================================

    const handleSystemNotificationChange = async (e) => {
        const newValue = e.target.checked;
        const previousValue = systemNotifications;

        setSystemNotifications(newValue);

        const success = await updateNotificationPreferences(
            emailNotifications,
            newValue
        );

        if (!success) {
            setSystemNotifications(previousValue);
        }
    };

    // =====================================================
    // CHANGE PASSWORD
    // Requires secure backend endpoint:
    // PUT /api/users/change-password
    // =====================================================

    const handleChangePassword = async (e) => {
        e.preventDefault();

        setPasswordError("");
        setPasswordSuccess("");

        if (
            !currentPassword.trim() ||
            !password ||
            !confirmPassword
        ) {
            setPasswordError(
                "Please fill in all password fields."
            );
            return;
        }

        if (password.length < 6) {
            setPasswordError(
                "New password must be at least 6 characters."
            );
            return;
        }

        if (password !== confirmPassword) {
            setPasswordError(
                "New password and confirmation do not match."
            );
            return;
        }

        if (currentPassword === password) {
            setPasswordError(
                "Your new password must be different from your current password."
            );
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            setPasswordError(
                "Your session has expired. Please sign in again."
            );
            return;
        }

        setPasswordLoading(true);

        try {
            const response = await fetch(
                "https://keystone-backend-afjc.onrender.com/api/users/change-password",
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        currentPassword,
                        password,
                    }),
                }
            );

            const responseText = await response.text();

            let data = {};

            if (responseText) {
                try {
                    data = JSON.parse(responseText);
                } catch {
                    data = { message: responseText };
                }
            }

            if (!response.ok) {
                if (response.status === 401) {
                    setPasswordError(
                        "Your session is invalid or your current password is incorrect. Please check and try again."
                    );
                } else if (response.status === 403) {
                    setPasswordError(
                        "You are not authorized to change this password."
                    );
                } else {
                    setPasswordError(
                        data.message ||
                        data.error ||
                        "Unable to update password."
                    );
                }

                return;
            }

            setCurrentPassword("");
            setPassword("");
            setConfirmPassword("");

            setPasswordSuccess(
                "Password updated successfully."
            );
        } catch (error) {
            console.error(
                "Change password failed:",
                error
            );

            setPasswordError(
                "Unable to connect to the server. Please try again."
            );
        } finally {
            setPasswordLoading(false);
        }
    };

    // =====================================================
    // RESET SETTINGS
    // =====================================================

    const handleResetSettings = async () => {
        resetSettings();

        const success = await updateNotificationPreferences(
            true,
            true
        );

        if (success) {
            setEmailNotifications(true);
            setSystemNotifications(true);

            alert("Settings reset successfully.");
        }
    };

    // =====================================================
    // RETURN
    // =====================================================

    return (
        <>
            <Navbar />
            <Sidebar />

            <main
                className={`settings-page ${
                    darkMode ? "settings-dark" : ""
                }`}
            >
                <div className="settings-container">
                    {/* HEADER */}

                    <div className="settings-header">
                        <span className="settings-eyebrow">
                            ACCOUNT SETTINGS
                        </span>

                        <h1>Settings</h1>

                        <p>
                            Manage your account, security and
                            application preferences.
                        </p>
                    </div>

                    {/* SECURITY */}

                    <section className="settings-card">
                        <div className="settings-card-header">
                            <div>
                                <span className="settings-section-label">
                                    SECURITY
                                </span>

                                <h2>Change Password</h2>

                                <p>
                                    Update your password to keep
                                    your account secure.
                                </p>
                            </div>

                            <div className="settings-icon">
                                🔐
                            </div>
                        </div>

                        <form onSubmit={handleChangePassword}>
                            {/* CURRENT PASSWORD */}

                            <div className="settings-form-group">
                                <label htmlFor="currentPassword">
                                    Current Password
                                </label>

                                <div className="password-wrapper">
                                    <input
                                        id="currentPassword"
                                        type={
                                            showCurrentPassword
                                                ? "text"
                                                : "password"
                                        }
                                        placeholder="Enter current password"
                                        autoComplete="current-password"
                                        value={currentPassword}
                                        onChange={(e) =>
                                            setCurrentPassword(
                                                e.target.value
                                            )
                                        }
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="password-toggle"
                                        aria-label={
                                            showCurrentPassword
                                                ? "Hide current password"
                                                : "Show current password"
                                        }
                                        onClick={() =>
                                            setShowCurrentPassword(
                                                !showCurrentPassword
                                            )
                                        }
                                    >
                                        {showCurrentPassword
                                            ? "🙈"
                                            : "👁️"}
                                    </button>
                                </div>
                            </div>

                            {/* NEW PASSWORD */}

                            <div className="settings-form-group">
                                <label htmlFor="newPassword">
                                    New Password
                                </label>

                                <div className="password-wrapper">
                                    <input
                                        id="newPassword"
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        placeholder="Enter new password"
                                        autoComplete="new-password"
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(
                                                e.target.value
                                            )
                                        }
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="password-toggle"
                                        aria-label={
                                            showPassword
                                                ? "Hide new password"
                                                : "Show new password"
                                        }
                                        onClick={() =>
                                            setShowPassword(
                                                !showPassword
                                            )
                                        }
                                    >
                                        {showPassword
                                            ? "🙈"
                                            : "👁️"}
                                    </button>
                                </div>
                            </div>

                            {/* CONFIRM PASSWORD */}

                            <div className="settings-form-group">
                                <label htmlFor="confirmPassword">
                                    Confirm New Password
                                </label>

                                <div className="password-wrapper">
                                    <input
                                        id="confirmPassword"
                                        type={
                                            showConfirmPassword
                                                ? "text"
                                                : "password"
                                        }
                                        placeholder="Confirm new password"
                                        autoComplete="new-password"
                                        value={confirmPassword}
                                        onChange={(e) =>
                                            setConfirmPassword(
                                                e.target.value
                                            )
                                        }
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="password-toggle"
                                        aria-label={
                                            showConfirmPassword
                                                ? "Hide confirmation password"
                                                : "Show confirmation password"
                                        }
                                        onClick={() =>
                                            setShowConfirmPassword(
                                                !showConfirmPassword
                                            )
                                        }
                                    >
                                        {showConfirmPassword
                                            ? "🙈"
                                            : "👁️"}
                                    </button>
                                </div>
                            </div>

                            {/* ERROR MESSAGE */}

                            {passwordError && (
                                <p
                                    className="password-error"
                                    role="alert"
                                >
                                    {passwordError}
                                </p>
                            )}

                            {/* SUCCESS MESSAGE */}

                            {passwordSuccess && (
                                <p
                                    className="password-success"
                                    role="status"
                                >
                                    {passwordSuccess}
                                </p>
                            )}

                            <button
                                type="submit"
                                className="settings-primary-btn"
                                disabled={passwordLoading}
                            >
                                {passwordLoading
                                    ? "Updating Password..."
                                    : "🔒 Update Password"}
                            </button>
                        </form>
                    </section>

                    {/* NOTIFICATIONS */}

                    <section className="settings-card">
                        <div className="settings-card-header">
                            <div>
                                <span className="settings-section-label">
                                    NOTIFICATIONS
                                </span>

                                <h2>
                                    Notification Preferences
                                </h2>

                                <p>
                                    Choose how Keystone keeps you
                                    informed.
                                </p>
                            </div>

                            <div className="settings-icon">
                                🔔
                            </div>
                        </div>

                        {/* EMAIL NOTIFICATIONS */}

                        <div className="settings-option">
                            <div>
                                <h3>Email Notifications</h3>

                                <p>
                                    Receive important updates
                                    through email.
                                </p>
                            </div>

                            <label className="switch">
                                <input
                                    type="checkbox"
                                    checked={emailNotifications}
                                    onChange={
                                        handleEmailNotificationChange
                                    }
                                />

                                <span className="slider"></span>
                            </label>
                        </div>

                        {/* SYSTEM NOTIFICATIONS */}

                        <div className="settings-option">
                            <div>
                                <h3>System Notifications</h3>

                                <p>
                                    Show notifications for
                                    system activity.
                                </p>
                            </div>

                            <label className="switch">
                                <input
                                    type="checkbox"
                                    checked={systemNotifications}
                                    onChange={
                                        handleSystemNotificationChange
                                    }
                                />

                                <span className="slider"></span>
                            </label>
                        </div>
                    </section>

                    {/* APPEARANCE */}

                    <section className="settings-card">
                        <div className="settings-card-header">
                            <div>
                                <span className="settings-section-label">
                                    APPEARANCE
                                </span>

                                <h2>
                                    Application Preferences
                                </h2>

                                <p>
                                    Customize how the Keystone
                                    dashboard looks.
                                </p>
                            </div>

                            <div className="settings-icon">
                                🎨
                            </div>
                        </div>

                        {/* DARK MODE */}

                        <div className="settings-option">
                            <div>
                                <h3>Dark Mode</h3>

                                <p>
                                    Switch the entire Keystone
                                    application to a dark appearance.
                                </p>
                            </div>

                            <label className="switch">
                                <input
                                    type="checkbox"
                                    checked={darkMode}
                                    onChange={(e) =>
                                        setDarkMode(
                                            e.target.checked
                                        )
                                    }
                                />

                                <span className="slider"></span>
                            </label>
                        </div>
                    </section>

                    {/* ACCOUNT ACTIONS */}

                    <section className="settings-card">
                        <div className="settings-card-header">
                            <div>
                                <span className="settings-section-label">
                                    ACCOUNT
                                </span>

                                <h2>Account Actions</h2>

                                <p>
                                    Manage your application
                                    preferences.
                                </p>
                            </div>

                            <div className="settings-icon">
                                ⚙️
                            </div>
                        </div>

                        <button
                            type="button"
                            className="settings-reset-btn"
                            onClick={handleResetSettings}
                        >
                            ↻ Reset Settings
                        </button>
                    </section>
                </div>
            </main>
        </>
    );
}

export default Settings;

