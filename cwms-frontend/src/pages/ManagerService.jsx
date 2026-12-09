
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../css/managerServices.css';

function ManagerService() {

    const navigate = useNavigate();

    const [services, setServices] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [processingId, setProcessingId] = useState(null);

    const [showModal, setShowModal] = useState(false);
    const [editingService, setEditingService] = useState(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const [serviceData, setServiceData] = useState({
        serviceName: '',
        price: ''
    });

    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const API_URL = 'http://localhost:8080/cwms/manager/services';

    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');

        return {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
        };
    };

    const handleUnauthorized = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('email');
        localStorage.removeItem('role');
        navigate('/login');
    };

    const loadServices = async () => {
        setIsLoading(true);
        setError('');

        try {
            const response = await fetch(API_URL, {
                method: 'GET',
                headers: getAuthHeaders()
            });

            if (response.status === 401 || response.status === 403) {
                handleUnauthorized();
                return;
            }

            if (!response.ok) {
                throw new Error('Failed to load services.');
            }

            const data = await response.json();

            setServices(Array.isArray(data) ? data : data.services || []);

        } catch (err) {
            console.error('Load services error:', err);
            setError(err.message || 'Unable to load services.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadServices();
    }, []);

    const activeServices = services.filter(service => service.active === true);
    const inactiveServices = services.filter(service => service.active !== true);

    const filteredServices = useMemo(() => {
        return services.filter(service => {
            const matchesSearch = service.serviceName
                ?.toLowerCase()
                .includes(searchTerm.toLowerCase());

            const matchesStatus =
                statusFilter === 'ALL' ||
                (statusFilter === 'ACTIVE' && service.active === true) ||
                (statusFilter === 'INACTIVE' && service.active !== true);

            return matchesSearch && matchesStatus;
        });
    }, [services, searchTerm, statusFilter]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setServiceData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const openAddModal = () => {
        setEditingService(null);
        setServiceData({ serviceName: '', price: '' });
        setError('');
        setSuccess('');
        setShowModal(true);
    };

    const openEditModal = (service) => {
        setEditingService(service);

        setServiceData({
            serviceName: service.serviceName,
            price: String(service.price)
        });

        setError('');
        setSuccess('');
        setShowModal(true);
    };

    const closeModal = () => {
        if (isSaving) return;

        setShowModal(false);
        setEditingService(null);
        setServiceData({ serviceName: '', price: '' });
        setError('');
    };

    const handleSaveService = async (event) => {
        event.preventDefault();

        setSuccess('');
        setError('');

        const serviceName = serviceData.serviceName.trim();
        const price = Number(serviceData.price);

        if (!serviceName) {
            setError('Please enter the service name.');
            return;
        }

        if (
            serviceData.price === '' ||
            !Number.isFinite(price) ||
            price < 0
        ) {
            setError('Please enter a valid service price.');
            return;
        }

        const isEditing = editingService !== null;
        const payload = { serviceName, price };

        setIsSaving(true);

        try {
            const response = await fetch(
                isEditing ? `${API_URL}/${editingService.id}` : API_URL,
                {
                    method: isEditing ? 'PUT' : 'POST',
                    headers: getAuthHeaders(),
                    body: JSON.stringify(payload)
                }
            );

            if (response.status === 401 || response.status === 403) {
                handleUnauthorized();
                return;
            }

            const responseText = await response.text();
            let data = {};

            if (responseText) {
                try {
                    data = JSON.parse(responseText);
                } catch {
                    data = {};
                }
            }

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    `Failed to ${isEditing ? 'update' : 'add'} service.`
                );
            }

            setSuccess(
                data.message ||
                `Service ${isEditing ? 'updated' : 'added'} successfully.`
            );

            // Close modal directly; isSaving is still true here.
            setShowModal(false);
            setEditingService(null);
            setServiceData({ serviceName: '', price: '' });

            await loadServices();

        } catch (err) {
            console.error('Save service error:', err);
            setError(err.message || 'Unable to save service.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleServiceStatus = async (service) => {
        const isActive = service.active === true;

        const confirmed = window.confirm(
            isActive
                ? `Deactivate "${service.serviceName}"?`
                : `Activate "${service.serviceName}"?`
        );

        if (!confirmed) return;

        setSuccess('');
        setError('');
        setProcessingId(service.id);

        try {
            const response = await fetch(
                isActive
                    ? `${API_URL}/${service.id}`
                    : `${API_URL}/${service.id}/activate`,
                {
                    method: isActive ? 'DELETE' : 'PATCH',
                    headers: getAuthHeaders()
                }
            );

            if (response.status === 401 || response.status === 403) {
                handleUnauthorized();
                return;
            }

            const responseText = await response.text();
            let data = {};

            if (responseText) {
                try {
                    data = JSON.parse(responseText);
                } catch {
                    data = {};
                }
            }

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to change service status.'
                );
            }

            setSuccess(
                data.message ||
                `Service ${isActive ? 'deactivated' : 'activated'} successfully.`
            );

            await loadServices();

        } catch (err) {
            console.error('Service status error:', err);
            setError(err.message || 'Unable to change service status.');
        } finally {
            setProcessingId(null);
        }
    };

    const formatPrice = (price) => {
        return Number(price || 0).toLocaleString('en-TZ', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    return (
        <div className="manager-services-page">

            {/* PAGE HEADER */}
            <div className="services-page-header">
                <div className="services-page-title">
                    <span className="services-eyebrow">
                        MANAGEMENT / SERVICES
                    </span>

                    <h2>Car Wash Services</h2>

                    <p>
                        Manage your car wash services, prices and availability.
                    </p>
                </div>

                <button
                    type="button"
                    className="add-service-btn"
                    onClick={openAddModal}
                >
                    <i className="bi bi-plus-lg"></i>
                    Add New Service
                </button>
            </div>

            {/* ALERTS */}
            {success && (
                <div className="service-alert service-alert-success">
                    <i className="bi bi-check-circle-fill"></i>
                    <span>{success}</span>
                    <button type="button" onClick={() => setSuccess('')}>
                        <i className="bi bi-x-lg"></i>
                    </button>
                </div>
            )}

            {error && (
                <div className="service-alert service-alert-error">
                    <i className="bi bi-exclamation-circle-fill"></i>
                    <span>{error}</span>
                    <button type="button" onClick={() => setError('')}>
                        <i className="bi bi-x-lg"></i>
                    </button>
                </div>
            )}

            {/* SUMMARY CARDS */}
            <div className="services-summary-grid">

                <div className="service-stat-card">
                    <div className="service-stat-icon stat-icon-blue">
                        <i className="bi bi-grid-fill"></i>
                    </div>
                    <div className="service-stat-info">
                        <span>Total Services</span>
                        <h3>{services.length}</h3>
                        <small>Registered services</small>
                    </div>
                    <div className="service-stat-decoration">
                        <i className="bi bi-grid"></i>
                    </div>
                </div>

                <div className="service-stat-card">
                    <div className="service-stat-icon stat-icon-green">
                        <i className="bi bi-check-circle-fill"></i>
                    </div>
                    <div className="service-stat-info">
                        <span>Active Services</span>
                        <h3>{activeServices.length}</h3>
                        <small>Currently available</small>
                    </div>
                    <div className="service-stat-decoration">
                        <i className="bi bi-check2-circle"></i>
                    </div>
                </div>

                <div className="service-stat-card">
                    <div className="service-stat-icon stat-icon-orange">
                        <i className="bi bi-pause-circle-fill"></i>
                    </div>
                    <div className="service-stat-info">
                        <span>Inactive Services</span>
                        <h3>{inactiveServices.length}</h3>
                        <small>Currently unavailable</small>
                    </div>
                    <div className="service-stat-decoration">
                        <i className="bi bi-pause-circle"></i>
                    </div>
                </div>

            </div>

            {/* SERVICES TABLE */}
            <div className="services-table-card">

                <div className="services-table-header">
                    <div>
                        <span className="services-section-label">
                            SERVICE DIRECTORY
                        </span>
                        <h5>All Services</h5>
                        <p>Manage your service catalogue and pricing.</p>
                    </div>

                    <button
                        type="button"
                        className="refresh-services-btn"
                        onClick={loadServices}
                        disabled={isLoading}
                        title="Refresh services"
                    >
                        <i className={`bi bi-arrow-clockwise ${isLoading ? 'service-spin' : ''}`}></i>
                    </button>
                </div>

                {/* SEARCH AND FILTER */}
                <div className="services-toolbar">

                    <div className="service-search-box">
                        <i className="bi bi-search"></i>
                        <input
                            type="text"
                            placeholder="Search service name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                        {searchTerm && (
                            <button
                                type="button"
                                onClick={() => setSearchTerm('')}
                                aria-label="Clear search"
                            >
                                <i className="bi bi-x-circle-fill"></i>
                            </button>
                        )}
                    </div>

                    <div className="service-filter-box">
                        <i className="bi bi-funnel"></i>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="ALL">All Services</option>
                            <option value="ACTIVE">Active Only</option>
                            <option value="INACTIVE">Inactive Only</option>
                        </select>
                    </div>

                </div>

                <div className="table-responsive">
                    <table className="table services-manager-table">

                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Service Name</th>
                                <th>Price</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {isLoading ? (
                                <tr>
                                    <td colSpan="5">
                                        <div className="services-loading">
                                            <div className="spinner-border" role="status"></div>
                                            <span>Loading services...</span>
                                        </div>
                                    </td>
                                </tr>

                            ) : filteredServices.length === 0 ? (
                                <tr>
                                    <td colSpan="5">
                                        <div className="services-empty-state">
                                            <div className="services-empty-icon">
                                                <i className="bi bi-search"></i>
                                            </div>

                                            <h5>
                                                {services.length === 0
                                                    ? 'No Services Found'
                                                    : 'No Matching Services'}
                                            </h5>

                                            <p>
                                                {services.length === 0
                                                    ? "You haven't registered any services yet."
                                                    : 'Try changing your search or status filter.'}
                                            </p>

                                            {services.length === 0 && (
                                                <button
                                                    type="button"
                                                    className="add-first-service-btn"
                                                    onClick={openAddModal}
                                                >
                                                    <i className="bi bi-plus-lg"></i>
                                                    Add Your First Service
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>

                            ) : (
                                filteredServices.map((service, index) => {

                                    const isActive = service.active === true;

                                    return (
                                        <tr
                                            key={service.id}
                                            className={!isActive ? 'inactive-service-row' : ''}
                                        >
                                            <td className="service-number">
                                                {index + 1}
                                            </td>

                                            <td>
                                                <div className="service-name-cell">
                                                    <div className="service-row-icon">
                                                        <i className="bi bi-droplet-fill"></i>
                                                    </div>

                                                    <div>
                                                        <strong>{service.serviceName}</strong>
                                                        <small>Car wash service</small>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="service-price">
                                                    TSh {formatPrice(service.price)}
                                                </span>
                                            </td>

                                            <td>
                                                <span className={`service-status-badge ${isActive ? 'status-active' : 'status-inactive'}`}>
                                                    <i className={`bi ${isActive ? 'bi-check-circle-fill' : 'bi-pause-circle-fill'}`}></i>
                                                    {isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="service-actions">

                                                    <button
                                                        type="button"
                                                        className="edit-service-btn"
                                                        onClick={() => openEditModal(service)}
                                                        title="Edit service"
                                                    >
                                                        <i className="bi bi-pencil-square"></i>
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className={isActive ? 'deactivate-service-btn' : 'activate-service-btn'}
                                                        onClick={() => handleServiceStatus(service)}
                                                        disabled={processingId === service.id}
                                                        title={isActive ? 'Deactivate service' : 'Activate service'}
                                                    >
                                                        {processingId === service.id ? (
                                                            <>
                                                                <span className="spinner-border spinner-border-sm"></span>
                                                                Processing...
                                                            </>
                                                        ) : isActive ? (
                                                            <>
                                                                <i className="bi bi-pause-circle"></i>
                                                                Deactivate
                                                            </>
                                                        ) : (
                                                            <>
                                                                <i className="bi bi-check-circle"></i>
                                                                Activate
                                                            </>
                                                        )}
                                                    </button>

                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}

                        </tbody>
                    </table>
                </div>

                {!isLoading && services.length > 0 && (
                    <div className="services-table-footer">
                        <span>
                            Showing <strong>{filteredServices.length}</strong> of{' '}
                            <strong>{services.length}</strong> services
                        </span>
                        <span className="services-footer-indicator">
                            <i className="bi bi-circle-fill"></i>
                            Live service records
                        </span>
                    </div>
                )}

            </div>

            {/* ADD / EDIT MODAL */}
            {showModal && (
                <div
                    className="service-modal-backdrop"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeModal();
                        }
                    }}
                >
                    <div className="service-modal">

                        <div className="service-modal-header">
                            <div className="service-modal-heading">
                                <div className="service-modal-icon">
                                    <i className="bi bi-droplet-fill"></i>
                                </div>

                                <div>
                                    <h5>
                                        {editingService
                                            ? 'Edit Car Wash Service'
                                            : 'Add Car Wash Service'}
                                    </h5>
                                    <p>
                                        {editingService
                                            ? 'Update the service details below.'
                                            : 'Enter the details of your new service.'}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="service-modal-close"
                                onClick={closeModal}
                                disabled={isSaving}
                            >
                                <i className="bi bi-x-lg"></i>
                            </button>
                        </div>

                        <form onSubmit={handleSaveService}>
                            <div className="service-modal-body">

                                <div className="service-form-group">
                                    <label htmlFor="serviceName">
                                        Service Name
                                    </label>

                                    <input
                                        type="text"
                                        id="serviceName"
                                        name="serviceName"
                                        value={serviceData.serviceName}
                                        onChange={handleChange}
                                        placeholder="e.g. Full Car Wash"
                                        maxLength="100"
                                        required
                                    />
                                </div>

                                <div className="service-form-group">
                                    <label htmlFor="servicePrice">
                                        Service Price (TSh)
                                    </label>

                                    <div className="service-price-input">
                                        <span>TSh</span>
                                        <input
                                            type="number"
                                            id="servicePrice"
                                            name="price"
                                            value={serviceData.price}
                                            onChange={handleChange}
                                            placeholder="e.g. 15000"
                                            min="0"
                                            step="0.01"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="service-form-note">
                                    <i className="bi bi-info-circle"></i>
                                    Make sure the service name and price are correct.
                                </div>

                            </div>

                            <div className="service-modal-footer">
                                <button
                                    type="button"
                                    className="service-cancel-btn"
                                    onClick={closeModal}
                                    disabled={isSaving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="service-save-btn"
                                    disabled={isSaving}
                                >
                                    {isSaving ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm"></span>
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <i className={`bi ${editingService ? 'bi-check-circle' : 'bi-plus-circle'}`}></i>
                                            {editingService ? 'Update Service' : 'Add Service'}
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>

                    </div>
                </div>
            )}

        </div>
    );
}

export default ManagerService;
