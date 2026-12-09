
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../css/managerSettings.css';

function ManagerSettings() {

    const navigate = useNavigate();

    const API_URL = 'http://localhost:8080/cwms/manager';

    // =========================================
    // STATES
    // =========================================

    const [manager, setManager] = useState({
        name: '',
        email: '',
        phone: '',
    });

    const [profileData, setProfileData] = useState({
        email: '',
        phone: '',
    });

    const [passwordData, setPasswordData] = useState({
        oldPassword: '',
        newPassword: '',
    });

    const [isLoading, setIsLoading] = useState(true);
    const [isSavingProfile, setIsSavingProfile] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);

    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');


    // =========================================
    // AUTHENTICATION
    // =========================================

    const getToken = () => localStorage.getItem('token');

    const handleUnauthorized = () => {

        localStorage.removeItem('token');
        localStorage.removeItem('email');
        localStorage.removeItem('role');

        navigate('/login');
    };


    // =========================================
    // FETCH MANAGER PROFILE
    // =========================================

    const loadManagerProfile = async () => {

        const token = getToken();

        if (!token) {
            navigate('/login');
            return;
        }

        try {

            setIsLoading(true);
            setError('');

            const response = await fetch(
                `${API_URL}/settings`,
                {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            if (response.status === 401 || response.status === 403) {
                handleUnauthorized();
                return;
            }

            if (!response.ok) {
                throw new Error('Failed to load manager profile.');
            }

            const data = await response.json();

            const managerData = data.manager;

            if (!managerData) {
                throw new Error('Manager data was not returned by backend.');
            }

            setManager({
                name: managerData.name || '',
                email: managerData.email || '',
                phone: managerData.phone || '',
            });

            setProfileData({
                email: managerData.email || '',
                phone: managerData.phone || '',
            });

        } catch (err) {

            console.error('Load profile error:', err);
            setError(err.message);

        } finally {
            setIsLoading(false);
        }
    };


    useEffect(() => {
        loadManagerProfile();
    }, []);


    // =========================================
    // HANDLE PROFILE INPUT
    // =========================================

    const handleProfileChange = (e) => {

        const { name, value } = e.target;

        setProfileData(previous => ({
            ...previous,
            [name]: value,
        }));
    };


    // =========================================
    // UPDATE PROFILE
    // =========================================

    const handleProfileSubmit = async (e) => {

        e.preventDefault();

        setSuccess('');
        setError('');

        const email = profileData.email.trim().toLowerCase();
        const phone = profileData.phone.trim();

        if (!email || !phone) {
            setError('Please fill in all required fields.');
            return;
        }

        const token = getToken();

        if (!token) {
            navigate('/login');
            return;
        }

        try {

            setIsSavingProfile(true);

            const response = await fetch(
                `${API_URL}/profile`,
                {
                    method: 'PUT',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        email: email,
                        phone: phone,
                    }),
                }
            );

            if (response.status === 401 || response.status === 403) {
                handleUnauthorized();
                return;
            }

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to update profile.'
                );
            }

            setSuccess(
                data.message || 'Personal information updated successfully.'
            );

            await loadManagerProfile();

        } catch (err) {

            console.error('Update profile error:', err);
            setError(err.message);

        } finally {
            setIsSavingProfile(false);
        }
    };


    // =========================================
    // HANDLE PASSWORD INPUT
    // =========================================

    const handlePasswordChange = (e) => {

        const { name, value } = e.target;

        setPasswordData(previous => ({
            ...previous,
            [name]: value,
        }));
    };


    // =========================================
    // CHANGE PASSWORD
    // =========================================

    const handlePasswordSubmit = async (e) => {

        e.preventDefault();

        setSuccess('');
        setError('');

        const oldPassword = passwordData.oldPassword;
        const newPassword = passwordData.newPassword;

        if (!oldPassword || !newPassword) {
            setError('Please fill in both password fields.');
            return;
        }

        if (newPassword.length < 6) {
            setError('New password must contain at least 6 characters.');
            return;
        }

        if (oldPassword === newPassword) {
            setError('New password must be different from your current password.');
            return;
        }

        const token = getToken();

        if (!token) {
            navigate('/login');
            return;
        }

        try {

            setIsChangingPassword(true);

            const response = await fetch(
                `${API_URL}/change-password`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        oldPassword: oldPassword,
                        newPassword: newPassword,
                    }),
                }
            );

            if (response.status === 401 || response.status === 403) {
                handleUnauthorized();
                return;
            }

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to change password.'
                );
            }

            setSuccess(
                data.message || 'Password changed successfully.'
            );

            setPasswordData({
                oldPassword: '',
                newPassword: '',
            });

        } catch (err) {

            console.error('Change password error:', err);
            setError(err.message);

        } finally {
            setIsChangingPassword(false);
        }
    };


    // =========================================
    // LOADING SCREEN
    // =========================================

    if (isLoading) {

        return (

            <div className="manager-loading-screen">

                <div className="manager-loading-content">

                    <div className="manager-loading-logo">
                        <i className="bi bi-droplet-fill"></i>
                    </div>

                    <div className="spinner-border text-primary"></div>

                    <h5>Loading Account Settings</h5>

                    <p>Please wait while we load your information...</p>

                </div>

            </div>

        );
    }


    // =========================================
    // PAGE CONTENT
    // =========================================

    return (

        <>

            {/* SUCCESS MESSAGE */}

            {success && (

                <div className="alert alert-success manager-alert">

                    <i className="bi bi-check-circle-fill me-2"></i>

                    {success}

                    <button
                        type="button"
                        className="btn-close float-end"
                        onClick={() => setSuccess('')}
                    ></button>

                </div>

            )}


            {/* ERROR MESSAGE */}

            {error && (

                <div className="alert alert-danger manager-alert">

                    <i className="bi bi-exclamation-circle-fill me-2"></i>

                    {error}

                    <button
                        type="button"
                        className="btn-close float-end"
                        onClick={() => setError('')}
                    ></button>

                </div>

            )}


            {/* SETTINGS SECTION */}

            <section className="dashboard-section manager-settings-section">

                {/* SECTION HEADER */}

                <div className="manager-settings-header">

                    <div>

                        <span className="section-label">
                            ACCOUNT
                        </span>

                        <h2>Account Settings</h2>

                        <p>
                            Manage your personal information and account security.
                        </p>

                    </div>

                    <div className="settings-header-icon">
                        <i className="bi bi-gear-fill"></i>
                    </div>

                </div>


                <div className="row g-4">


                    {/* =====================================
                        PERSONAL INFORMATION
                    ====================================== */}

                    <div className="col-lg-6">

                        <div className="settings-card">

                            <div className="settings-title">

                                <i className="bi bi-person-lines-fill"></i>

                                <div>

                                    <h4>Personal Information</h4>

                                    <p>
                                        Update your contact information
                                    </p>

                                </div>

                            </div>


                            <form onSubmit={handleProfileSubmit}>

                                {/* NAME */}

                                <div className="mb-3">

                                    <label className="form-label">
                                        Name
                                    </label>

                                    <input
                                        type="text"
                                        className="form-control"
                                        value={manager.name}
                                        disabled
                                    />

                                    <small className="settings-input-hint">
                                        Your account name cannot be changed here.
                                    </small>

                                </div>


                                {/* EMAIL */}

                                <div className="mb-3">

                                    <label className="form-label">
                                        Email Address
                                    </label>

                                    <input
                                        type="email"
                                        name="email"
                                        className="form-control"
                                        value={profileData.email}
                                        onChange={handleProfileChange}
                                        required
                                    />

                                </div>


                                {/* PHONE */}

                                <div className="mb-3">

                                    <label className="form-label">
                                        Phone Number
                                    </label>

                                    <input
                                        type="text"
                                        name="phone"
                                        className="form-control"
                                        value={profileData.phone}
                                        onChange={handleProfileChange}
                                        required
                                    />

                                </div>


                                {/* SAVE PROFILE */}

                                <button
                                    type="submit"
                                    className="btn primary-btn"
                                    disabled={isSavingProfile}
                                >

                                    {isSavingProfile ? (

                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Saving...
                                        </>

                                    ) : (

                                        <>
                                            <i className="bi bi-check-lg me-2"></i>
                                            Save Changes
                                        </>

                                    )}

                                </button>

                            </form>

                        </div>

                    </div>


                    {/* =====================================
                        CHANGE PASSWORD
                    ====================================== */}

                    <div className="col-lg-6">

                        <div className="settings-card">

                            <div className="settings-title">

                                <i className="bi bi-shield-lock-fill"></i>

                                <div>

                                    <h4>Change Password</h4>

                                    <p>
                                        Keep your account secure
                                    </p>

                                </div>

                            </div>


                            <form onSubmit={handlePasswordSubmit}>

                                {/* CURRENT PASSWORD */}

                                <div className="mb-3">

                                    <label className="form-label">
                                        Current Password
                                    </label>

                                    <input
                                        type="password"
                                        name="oldPassword"
                                        className="form-control"
                                        placeholder="Enter current password"
                                        value={passwordData.oldPassword}
                                        onChange={handlePasswordChange}
                                        required
                                    />

                                </div>


                                {/* NEW PASSWORD */}

                                <div className="mb-3">

                                    <label className="form-label">
                                        New Password
                                    </label>

                                    <input
                                        type="password"
                                        name="newPassword"
                                        className="form-control"
                                        placeholder="Enter new password"
                                        value={passwordData.newPassword}
                                        onChange={handlePasswordChange}
                                        minLength={6}
                                        required
                                    />

                                    <small className="settings-input-hint">
                                        Minimum 6 characters.
                                    </small>

                                </div>


                                {/* CHANGE PASSWORD */}

                                <button
                                    type="submit"
                                    className="btn primary-btn"
                                    disabled={isChangingPassword}
                                >

                                    {isChangingPassword ? (

                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Changing...
                                        </>

                                    ) : (

                                        <>
                                            <i className="bi bi-key-fill me-2"></i>
                                            Change Password
                                        </>

                                    )}

                                </button>

                            </form>

                        </div>

                    </div>

                </div>

            </section>


            {/* FOOTER */}

            <footer className="manager-footer">

                <span>
                    © {new Date().getFullYear()} CarWash Management System
                </span>

                <span>
                    <i className="bi bi-shield-check"></i>
                    Secure Management Portal
                </span>

            </footer>

        </>

    );

}

export default ManagerSettings;
