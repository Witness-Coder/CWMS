
import React, { useState, useEffect } from "react";
import "../css/receptionSettings.css";

const API_BASE_URL = "http://localhost:8080";

function ReceptionSettings() {

    // =====================================
    // PROFILE STATES
    // =====================================

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: ""
    });

    const [isLoading, setIsLoading] = useState(true);
    const [isSavingProfile, setIsSavingProfile] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);

    // =====================================
    // PASSWORD STATES
    // =====================================

    const [passwordData, setPasswordData] = useState({
        oldPassword: "",
        newPassword: ""
    });

    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);

    // =====================================
    // ALERT STATES
    // =====================================

    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    // =====================================
    // AUTHORIZATION HEADERS
    // =====================================

    const getAuthHeaders = () => ({
        "Authorization": `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "application/json"
    });

    // =====================================
    // RESPONSE HANDLER
    // =====================================

    const readResponse = async (response) => {

        const text = await response.text();

        if (!text) return {};

        try {
            return JSON.parse(text);
        } catch {
            return { message: text };
        }
    };

    // =====================================
    // LOAD RECEPTIONIST PROFILE
    // =====================================

    const loadProfile = async () => {

        setIsLoading(true);
        setErrorMessage("");

        try {

            const response = await fetch(
                `${API_BASE_URL}/cwms/receptionist/settings`,
                {
                    method: "GET",
                    headers: getAuthHeaders()
                }
            );

            const data = await readResponse(response);

            if (response.status === 401 || response.status === 403) {
                throw new Error("Unauthorized. Please login again.");
            }

            if (!response.ok) {
                throw new Error(
                    data.message || data.error || "Failed to load profile."
                );
            }

            const receptionist = data.receptionist;

            if (!receptionist) {
                throw new Error("Receptionist information not found.");
            }

            setProfile({
                name: receptionist.name || receptionist.fullName || "",
                email: receptionist.email || "",
                phone: receptionist.phone || ""
            });

        } catch (error) {

            console.error("Profile loading error:", error);

            setErrorMessage(
                error.message || "Unable to load receptionist information."
            );

        } finally {

            setIsLoading(false);

        }
    };

    // =====================================
    // INITIAL LOAD
    // =====================================

    useEffect(() => {
        loadProfile();
    }, []);

    // =====================================
    // HANDLE PROFILE INPUTS
    // =====================================

    const handleProfileChange = (e) => {

        const { name, value } = e.target;

        setProfile(previous => ({
            ...previous,
            [name]: value
        }));

    };

    // =====================================
    // UPDATE PROFILE
    // =====================================

    const handleProfileSubmit = async (e) => {

        e.preventDefault();

        setSuccessMessage("");
        setErrorMessage("");

        if (!profile.email.trim() || !profile.phone.trim()) {
            setErrorMessage("Email and phone number are required.");
            return;
        }

        setIsSavingProfile(true);

        try {

            const requestBody = {
                email: profile.email.trim(),
                phone: profile.phone.trim()
            };

            const response = await fetch(
                `${API_BASE_URL}/cwms/receptionist/profile`,
                {
                    method: "PUT",
                    headers: getAuthHeaders(),
                    body: JSON.stringify(requestBody)
                }
            );

            const data = await readResponse(response);

            if (response.status === 401 || response.status === 403) {
                throw new Error("Unauthorized. Please login again.");
            }

            if (!response.ok) {
                throw new Error(
                    data.message || data.error || "Failed to update profile."
                );
            }

            setSuccessMessage(
                data.message || "Personal information updated successfully."
            );

            await loadProfile();

        } catch (error) {

            console.error("Profile update error:", error);

            setErrorMessage(
                error.message || "Unable to update personal information."
            );

        } finally {

            setIsSavingProfile(false);

        }
    };

    // =====================================
    // HANDLE PASSWORD INPUTS
    // =====================================

    const handlePasswordChange = (e) => {

        const { name, value } = e.target;

        setPasswordData(previous => ({
            ...previous,
            [name]: value
        }));

    };

    // =====================================
    // CHANGE PASSWORD
    // =====================================

    const handlePasswordSubmit = async (e) => {

        e.preventDefault();

        setSuccessMessage("");
        setErrorMessage("");

        if (!passwordData.oldPassword || !passwordData.newPassword) {
            setErrorMessage("Please fill in all password fields.");
            return;
        }

        if (passwordData.newPassword.length < 6) {
            setErrorMessage(
                "New password must contain at least 6 characters."
            );
            return;
        }

        setIsChangingPassword(true);

        try {

            const response = await fetch(
                `${API_BASE_URL}/cwms/receptionist/change-password`,
                {
                    method: "PUT",
                    headers: getAuthHeaders(),
                    body: JSON.stringify(passwordData)
                }
            );

            const data = await readResponse(response);

            if (response.status === 401 || response.status === 403) {
                throw new Error("Unauthorized. Please login again.");
            }

            if (!response.ok) {
                throw new Error(
                    data.message || data.error || "Failed to change password."
                );
            }

            setSuccessMessage(
                data.message || "Password changed successfully."
            );

            setPasswordData({
                oldPassword: "",
                newPassword: ""
            });

            setShowOldPassword(false);
            setShowNewPassword(false);

        } catch (error) {

            console.error("Password change error:", error);

            setErrorMessage(
                error.message || "Unable to change password."
            );

        } finally {

            setIsChangingPassword(false);

        }
    };

    // =====================================
    // COMPONENT UI
    // =====================================

    return (

        <div className="reception-settings-page">

            {/* PAGE HEADER */}

            <div className="rs-page-header">

                <div>
                    <span className="rs-eyebrow">
                        <i className="bi bi-gear-fill"></i>
                        ACCOUNT MANAGEMENT
                    </span>

                    <h2>Account Settings</h2>

                    <p>
                        Manage your personal information and account security.
                    </p>
                </div>

                <div className="rs-header-icon">
                    <i className="bi bi-person-gear"></i>
                </div>

            </div>

            {/* ALERT MESSAGES */}

            {successMessage && (
                <div className="rs-alert rs-success">
                    <i className="bi bi-check-circle-fill"></i>
                    <span>{successMessage}</span>

                    <button onClick={() => setSuccessMessage("")}>
                        <i className="bi bi-x-lg"></i>
                    </button>
                </div>
            )}

            {errorMessage && (
                <div className="rs-alert rs-error">
                    <i className="bi bi-exclamation-circle-fill"></i>
                    <span>{errorMessage}</span>

                    <button onClick={() => setErrorMessage("")}>
                        <i className="bi bi-x-lg"></i>
                    </button>
                </div>
            )}

            {/* SETTINGS CONTENT */}

            <div className="rs-settings-grid">

                {/* =================================
                    PERSONAL INFORMATION
                ================================= */}

                <div className="rs-settings-card">

                    <div className="rs-card-header">

                        <div className="rs-card-icon profile-icon">
                            <i className="bi bi-person-lines-fill"></i>
                        </div>

                        <div>
                            <h4>Personal Information</h4>
                            <p>Update your contact details</p>
                        </div>

                    </div>

                    {isLoading ? (

                        <div className="rs-loading">
                            <div className="rs-spinner"></div>
                            <p>Loading profile information...</p>
                        </div>

                    ) : (

                        <form onSubmit={handleProfileSubmit}>

                            {/* NAME */}

                            <div className="rs-form-group">

                                <label htmlFor="receptionistName">
                                    Full Name
                                </label>

                                <div className="rs-input-wrapper disabled-input">
                                    <i className="bi bi-person"></i>

                                    <input
                                        type="text"
                                        id="receptionistName"
                                        value={profile.name}
                                        disabled
                                    />
                                </div>

                                <small>
                                    Your name cannot be changed here.
                                </small>

                            </div>

                            {/* EMAIL */}

                            <div className="rs-form-group">

                                <label htmlFor="receptionistEmail">
                                    Email Address
                                </label>

                                <div className="rs-input-wrapper">
                                    <i className="bi bi-envelope"></i>

                                    <input
                                        type="email"
                                        id="receptionistEmail"
                                        name="email"
                                        placeholder="Enter your email"
                                        value={profile.email}
                                        onChange={handleProfileChange}
                                        required
                                    />
                                </div>

                            </div>

                            {/* PHONE */}

                            <div className="rs-form-group">

                                <label htmlFor="receptionistPhone">
                                    Phone Number
                                </label>

                                <div className="rs-input-wrapper">
                                    <i className="bi bi-telephone"></i>

                                    <input
                                        type="tel"
                                        id="receptionistPhone"
                                        name="phone"
                                        placeholder="Enter your phone number"
                                        value={profile.phone}
                                        onChange={handleProfileChange}
                                        required
                                    />
                                </div>

                            </div>

                            {/* SAVE BUTTON */}

                            <button
                                type="submit"
                                className="rs-submit-btn"
                                disabled={isSavingProfile || isLoading}
                            >

                                {isSavingProfile ? (
                                    <>
                                        <span className="rs-button-spinner"></span>
                                        Saving Changes...
                                    </>
                                ) : (
                                    <>
                                        <i className="bi bi-check-lg"></i>
                                        Save Changes
                                    </>
                                )}

                            </button>

                        </form>

                    )}

                </div>

                {/* =================================
                    CHANGE PASSWORD
                ================================= */}

                <div className="rs-settings-card">

                    <div className="rs-card-header">

                        <div className="rs-card-icon security-icon">
                            <i className="bi bi-shield-lock-fill"></i>
                        </div>

                        <div>
                            <h4>Change Password</h4>
                            <p>Keep your account secure</p>
                        </div>

                    </div>

                    <form onSubmit={handlePasswordSubmit}>

                        {/* CURRENT PASSWORD */}

                        <div className="rs-form-group">

                            <label htmlFor="oldPassword">
                                Current Password
                            </label>

                            <div className="rs-input-wrapper">
                                <i className="bi bi-lock"></i>

                                <input
                                    type={showOldPassword ? "text" : "password"}
                                    id="oldPassword"
                                    name="oldPassword"
                                    placeholder="Enter current password"
                                    value={passwordData.oldPassword}
                                    onChange={handlePasswordChange}
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="rs-password-toggle"
                                    onClick={() => setShowOldPassword(!showOldPassword)}
                                    aria-label="Toggle current password visibility"
                                >
                                    <i className={`bi ${showOldPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                                </button>

                            </div>

                        </div>

                        {/* NEW PASSWORD */}

                        <div className="rs-form-group">

                            <label htmlFor="newPassword">
                                New Password
                            </label>

                            <div className="rs-input-wrapper">
                                <i className="bi bi-shield-lock"></i>

                                <input
                                    type={showNewPassword ? "text" : "password"}
                                    id="newPassword"
                                    name="newPassword"
                                    placeholder="Enter new password"
                                    value={passwordData.newPassword}
                                    onChange={handlePasswordChange}
                                    autoComplete="new-password"
                                    minLength={6}
                                    required
                                />

                                <button
                                    type="button"
                                    className="rs-password-toggle"
                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                    aria-label="Toggle new password visibility"
                                >
                                    <i className={`bi ${showNewPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                                </button>

                            </div>

                            <small>
                                Password must contain at least 6 characters.
                            </small>

                        </div>

                        {/* SECURITY NOTICE */}

                        <div className="rs-security-notice">
                            <i className="bi bi-info-circle-fill"></i>

                            <span>
                                Never share your password with anyone.
                            </span>
                        </div>

                        {/* CHANGE PASSWORD BUTTON */}

                        <button
                            type="submit"
                            className="rs-submit-btn"
                            disabled={isChangingPassword}
                        >

                            {isChangingPassword ? (
                                <>
                                    <span className="rs-button-spinner"></span>
                                    Changing Password...
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-key-fill"></i>
                                    Change Password
                                </>
                            )}

                        </button>

                    </form>

                </div>

            </div>

        </div>

    );

}

export default ReceptionSettings;
