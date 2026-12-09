
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../css/managerReceptionist.css';

function ManagerReceptionist() {

    const navigate = useNavigate();

    const API_URL = 'http://localhost:8080/cwms/manager';

    const [receptionists, setReceptionists] = useState([]);

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [processingId, setProcessingId] = useState(null);

    const [showModal, setShowModal] = useState(false);

    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
    });


    // =========================================
    // AUTHENTICATION
    // =========================================

    const getToken = () => {
        return localStorage.getItem('token');
    };

    const handleUnauthorized = () => {

        localStorage.removeItem('token');
        localStorage.removeItem('email');
        localStorage.removeItem('role');

        navigate('/login');
    };


    // =========================================
    // FETCH RECEPTIONISTS
    // =========================================

    const fetchReceptionists = async () => {

        const token = getToken();

        if (!token) {
            navigate('/login');
            return;
        }

        try {

            setIsLoading(true);
            setError('');

            const response = await fetch(
                `${API_URL}/receptionists`,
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
                throw new Error('Failed to load receptionists.');
            }

            const data = await response.json();

            setReceptionists(
                Array.isArray(data)
                    ? data
                    : data.receptionists || []
            );

        } catch (err) {

            console.error('Receptionists error:', err);
            setError(err.message);

        } finally {
            setIsLoading(false);
        }
    };


    useEffect(() => {
        fetchReceptionists();
    }, []);


    // =========================================
    // HANDLE INPUT CHANGES
    // =========================================

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value,
        }));
    };


    // =========================================
    // RESET FORM
    // =========================================

    const resetForm = () => {

        setFormData({
            name: '',
            email: '',
            phone: '',
        });

    };


    // =========================================
    // ADD RECEPTIONIST
    // =========================================

    const handleSubmit = async (e) => {

        e.preventDefault();

        setSuccess('');
        setError('');

        const name = formData.name.trim();
        const email = formData.email.trim().toLowerCase();
        const phone = formData.phone.trim();

        if (!name || !email || !phone) {

            setError('Please fill in all required fields.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

            setError('Please enter a valid email address.');
            return;
        }

        // Automatically generate password
        const generatedPassword = `${email.slice(0, 3)}123`;

        const token = getToken();

        if (!token) {
            navigate('/login');
            return;
        }

        try {

            setIsSaving(true);

            const response = await fetch(
                `${API_URL}/receptionist/add`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        name: name,
                        email: email,
                        phone: phone,
                        password: generatedPassword,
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
                    data.message ||
                    data.error ||
                    'Failed to add receptionist.'
                );
            }

            setSuccess(
                `Receptionist added successfully. Initial password: ${generatedPassword}`
            );

            resetForm();
            setShowModal(false);

            await fetchReceptionists();

        } catch (err) {

            console.error('Add receptionist error:', err);
            setError(err.message);

        } finally {
            setIsSaving(false);
        }
    };


    // =========================================
    // REMOVE RECEPTIONIST
    // =========================================

    const handleRemove = async (id, name) => {

        const confirmed = window.confirm(
            `Are you sure you want to remove ${name}?`
        );

        if (!confirmed) return;

        const token = getToken();

        if (!token) {
            navigate('/login');
            return;
        }

        try {

            setProcessingId(id);
            setSuccess('');
            setError('');

            const response = await fetch(
                `${API_URL}/receptionist/${id}`,
                {
                    method: 'DELETE',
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

                const data = await response.json().catch(() => ({}));

                throw new Error(
                    data.message ||
                    data.error ||
                    'Failed to remove receptionist.'
                );
            }

            setSuccess(`${name} has been removed successfully.`);

            await fetchReceptionists();

        } catch (err) {

            console.error('Remove receptionist error:', err);
            setError(err.message);

        } finally {
            setProcessingId(null);
        }
    };


    // =========================================
    // LOADING SCREEN
    // =========================================

    if (isLoading) {

        return (

            <div className="manager-loading-screen receptionist-loading-screen">

                <div className="manager-loading-content">

                    <div className="manager-loading-logo">
                        <i className="bi bi-droplet-fill"></i>
                    </div>

                    <div className="spinner-border text-primary"></div>

                    <h5>Loading Receptionists</h5>

                    <p>Please wait while we load your staff information...</p>

                </div>

            </div>

        );
    }


    // =========================================
    // PAGE CONTENT
    // =========================================

    return (

        <div className="receptionist-page">

            {/* PAGE HEADER */}

            <section className="receptionist-page-header">

                <div>

                    <span className="receptionist-page-label">
                        MANAGEMENT CENTER
                    </span>

                    <h2>Receptionists</h2>

                    <p>
                        Manage your reception team and their account information.
                    </p>

                </div>

                <button
                    className="btn btn-primary"
                    onClick={() => {
                        setError('');
                        setSuccess('');
                        setShowModal(true);
                    }}
                >
                    <i className="bi bi-person-plus-fill me-2"></i>
                    Add Receptionist
                </button>

            </section>


            {/* ALERT MESSAGES */}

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


            {/* RECEPTIONIST SUMMARY */}

            <section className="receptionist-summary">

                <div className="receptionist-summary-content">

                    <div className="receptionist-summary-icon">
                        <i className="bi bi-people-fill"></i>
                    </div>

                    <div>

                        <span>Total Receptionists</span>

                        <h3>{receptionists.length}</h3>

                        <small>
                            Registered staff members
                        </small>

                    </div>

                </div>

                <div className="receptionist-summary-decoration">
                    <i className="bi bi-person-workspace"></i>
                </div>

            </section>


            {/* RECEPTIONISTS LIST */}

            <section className="dashboard-section receptionists-management-section">

                <div className="section-header">

                    <div className="section-heading">

                        <div className="section-title-icon reception-heading-icon">
                            <i className="bi bi-people-fill"></i>
                        </div>

                        <div>

                            <h5>Registered Receptionists</h5>

                            <small>
                                Manage your registered staff members
                            </small>

                        </div>

                    </div>

                    <span className="receptionist-count-badge">
                        {receptionists.length} Staff
                    </span>

                </div>


                <div className="row g-4 mt-2">

                    {receptionists.length === 0 ? (

                        <div className="col-12">

                            <div className="manager-empty-state">

                                <div className="empty-state-icon">
                                    <i className="bi bi-people"></i>
                                </div>

                                <strong>No receptionists found</strong>

                                <p>
                                    Add your first receptionist to get started.
                                </p>

                                <button
                                    className="btn btn-primary btn-sm"
                                    onClick={() => setShowModal(true)}
                                >
                                    <i className="bi bi-plus-lg me-2"></i>
                                    Add Receptionist
                                </button>

                            </div>

                        </div>

                    ) : (

                        receptionists.map((person) => (

                            <div
                                className="col-xl-4 col-lg-6 col-md-6"
                                key={person.id}
                            >

                                <div className="receptionist-card">

                                    <div className="receptionist-card-top">

                                        <div className="receptionist-avatar">
                                            <i className="bi bi-person-fill"></i>
                                        </div>

                                        <span className="role-badge">
                                            Receptionist
                                        </span>

                                    </div>


                                    <div className="receptionist-card-info">

                                        <h5>{person.name}</h5>

                                        <div className="receptionist-contact">

                                            <div>
                                                <i className="bi bi-envelope"></i>
                                                <span>{person.email}</span>
                                            </div>

                                            <div>
                                                <i className="bi bi-telephone"></i>
                                                <span>
                                                    {person.phone || 'Not provided'}
                                                </span>
                                            </div>

                                        </div>

                                    </div>


                                    <div className="receptionist-card-footer">

                                        <span>
                                            <i className="bi bi-shield-check me-1"></i>
                                            Staff Account
                                        </span>

                                        <button
                                            className="btn btn-outline-danger btn-sm"
                                            disabled={processingId === person.id}
                                            onClick={() => handleRemove(
                                                person.id,
                                                person.name
                                            )}
                                        >

                                            {processingId === person.id ? (

                                                <span className="spinner-border spinner-border-sm"></span>

                                            ) : (

                                                <>
                                                    <i className="bi bi-trash3 me-1"></i>
                                                    Remove
                                                </>

                                            )}

                                        </button>

                                    </div>

                                </div>

                            </div>

                        ))

                    )}

                </div>

            </section>


            {/* =====================================
                ADD RECEPTIONIST MODAL
            ====================================== */}

            {showModal && (

                <div
                    className="receptionist-modal-overlay"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setShowModal(false);
                            resetForm();
                        }
                    }}
                >

                    <div className="receptionist-modal">

                        <div className="receptionist-modal-header">

                            <div>

                                <div className="modal-heading-icon">
                                    <i className="bi bi-person-plus-fill"></i>
                                </div>

                                <h5>Add New Receptionist</h5>

                                <p>
                                    Enter the receptionist's personal information.
                                </p>

                            </div>

                            <button
                                type="button"
                                className="btn-close"
                                onClick={() => {
                                    setShowModal(false);
                                    resetForm();
                                }}
                            ></button>

                        </div>


                        <form onSubmit={handleSubmit}>

                            <div className="receptionist-modal-body">

                                <div className="mb-3">

                                    <label className="form-label">
                                        Full Name
                                    </label>

                                    <div className="input-group">

                                        <span className="input-group-text">
                                            <i className="bi bi-person"></i>
                                        </span>

                                        <input
                                            type="text"
                                            name="name"
                                            className="form-control"
                                            placeholder="Enter full name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                        />

                                    </div>

                                </div>


                                <div className="mb-3">

                                    <label className="form-label">
                                        Email Address
                                    </label>

                                    <div className="input-group">

                                        <span className="input-group-text">
                                            <i className="bi bi-envelope"></i>
                                        </span>

                                        <input
                                            type="email"
                                            name="email"
                                            className="form-control"
                                            placeholder="example@gmail.com"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                        />

                                    </div>

                                </div>


                                <div className="mb-3">

                                    <label className="form-label">
                                        Phone Number
                                    </label>

                                    <div className="input-group">

                                        <span className="input-group-text">
                                            <i className="bi bi-telephone"></i>
                                        </span>

                                        <input
                                            type="tel"
                                            name="phone"
                                            className="form-control"
                                            placeholder="Enter phone number"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            required
                                        />

                                    </div>

                                </div>


                                <div className="generated-password-info">

                                    <div className="generated-password-icon">
                                        <i className="bi bi-shield-lock-fill"></i>
                                    </div>

                                    <div>

                                        <strong>Automatic Password</strong>

                                        <p>
                                            The initial password will be generated
                                            automatically using the first three
                                            characters of the email followed by 123.
                                        </p>

                                    </div>

                                </div>

                            </div>


                            <div className="receptionist-modal-footer">

                                <button
                                    type="button"
                                    className="btn btn-light"
                                    disabled={isSaving}
                                    onClick={() => {
                                        setShowModal(false);
                                        resetForm();
                                    }}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={isSaving}
                                >

                                    {isSaving ? (

                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Saving...
                                        </>

                                    ) : (

                                        <>
                                            <i className="bi bi-person-plus-fill me-2"></i>
                                            Add Receptionist
                                        </>

                                    )}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}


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

        </div>

    );

}

export default ManagerReceptionist;
