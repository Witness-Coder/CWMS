
import React, { useState, useEffect, useMemo } from "react";
import "../css/receptionCars.css";

const API_BASE_URL = "http://localhost:8080";

function ReceptionCars() {

    const [records, setRecords] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    // =====================================
    // AUTHORIZATION HEADER
    // =====================================

    const getAuthHeaders = () => ({
        "Authorization": `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "application/json"
    });

    // =====================================
    // LOAD CAR RECORDS
    // =====================================

    const loadRecords = async () => {

        setIsLoading(true);
        setErrorMessage("");

        try {

            const response = await fetch(
                `${API_BASE_URL}/cwms/receptionist/carrecords`,
                {
                    method: "GET",
                    headers: getAuthHeaders()
                }
            );

            if (response.status === 401 || response.status === 403) {
                throw new Error("Session expired or access denied. Please login again.");
            }

            if (!response.ok) {
                throw new Error("Failed to load car records.");
            }

            const data = await response.json();

            setRecords(data.records || []);

        } catch (error) {

            console.error("Load records error:", error);

            setErrorMessage(error.message || "Unable to load car records.");

        } finally {

            setIsLoading(false);

        }
    };

    // =====================================
    // INITIAL LOAD
    // =====================================

    useEffect(() => {
        loadRecords();
    }, []);

    // =====================================
    // SEARCH RECORDS
    // =====================================

    const filteredRecords = useMemo(() => {

        const search = searchTerm.toLowerCase().trim();

        if (!search) return records;

        return records.filter(record => {

            const plate = record.car?.plateNo || "";
            const model = record.car?.model || "";
            const ticket = record.ticketNo || "";

            const services = (record.services || [])
                .map(service => service.serviceName)
                .join(" ");

            return (
                plate.toLowerCase().includes(search) ||
                model.toLowerCase().includes(search) ||
                ticket.toLowerCase().includes(search) ||
                services.toLowerCase().includes(search)
            );

        });

    }, [records, searchTerm]);

    // =====================================
    // SUMMARY COUNTS
    // =====================================

    const totalRecords = records.length;

    const paidRecords = records.filter(
        record => record.paid
    ).length;

    const pendingPayments = records.filter(
        record => !record.paid
    ).length;

    const carsOut = records.filter(
        record => record.carOut
    ).length;

    // =====================================
    // FORMAT DATE AND TIME
    // =====================================

    const formatDateTime = (dateValue) => {

        if (!dateValue) return "-";

        const date = new Date(dateValue);

        if (isNaN(date.getTime())) return dateValue;

        return date.toLocaleString("en-GB", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        });
    };

    // =====================================
    // FORMAT PRICE
    // =====================================

    const formatPrice = (price) => {

        return Number(price || 0).toLocaleString("en-US", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        });

    };

    // =====================================
    // MARK PAYMENT AS PAID
    // =====================================

    const markAsPaid = async (id) => {

        const confirmed = window.confirm(
            "Confirm that this car has been paid?"
        );

        if (!confirmed) return;

        setUpdatingId(id);
        setSuccessMessage("");
        setErrorMessage("");

        try {

            const response = await fetch(
                `${API_BASE_URL}/cwms/receptionist/cars/${id}/payment`,
                {
                    method: "PUT",
                    headers: getAuthHeaders()
                }
            );

            if (response.status === 401 || response.status === 403) {
                throw new Error("Unauthorized. Please login again.");
            }

            if (!response.ok) {
                throw new Error("Payment update failed.");
            }

            setSuccessMessage("Payment marked as paid successfully!");

            await loadRecords();

        } catch (error) {

            console.error("Payment error:", error);

            setErrorMessage(error.message || "Unable to update payment.");

        } finally {

            setUpdatingId(null);

        }
    };

    // =====================================
    // MARK CAR AS OUT
    // =====================================

    const markCarOut = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to mark this car as out?"
        );

        if (!confirmed) return;

        setUpdatingId(id);
        setSuccessMessage("");
        setErrorMessage("");

        try {

            const response = await fetch(
                `${API_BASE_URL}/cwms/receptionist/cars/${id}/out`,
                {
                    method: "PUT",
                    headers: getAuthHeaders()
                }
            );

            if (response.status === 401 || response.status === 403) {
                throw new Error("Unauthorized. Please login again.");
            }

            if (!response.ok) {
                throw new Error("Car out update failed.");
            }

            setSuccessMessage("Car marked as out successfully!");

            await loadRecords();

        } catch (error) {

            console.error("Car out error:", error);

            setErrorMessage(error.message || "Unable to mark car as out.");

        } finally {

            setUpdatingId(null);

        }
    };

    // =====================================
    // SERVICES DISPLAY
    // =====================================

    const formatServices = (services) => {

        if (!services || services.length === 0) {
            return <span className="rc-no-services">No services</span>;
        }

        return (
            <div className="rc-services-list">
                {services.map((service, index) => (
                    <span className="rc-service-badge" key={service.id ?? index}>
                        {service.serviceName}
                    </span>
                ))}
            </div>
        );
    };

    // =====================================
    // COMPONENT UI
    // =====================================

    return (

        <div className="reception-cars-page">

            {/* PAGE HEADER */}

            <div className="rc-page-header">

                <div>
                    <span className="rc-eyebrow">
                        <i className="bi bi-activity"></i>
                        LIVE MANAGEMENT
                    </span>

                    <h2>Car Wash Records</h2>

                    <p>
                        Monitor registered vehicles, payments and car departures.
                    </p>
                </div>

                <button
                    className="rc-refresh-btn"
                    onClick={loadRecords}
                    disabled={isLoading}
                >
                    <i className={`bi ${isLoading ? "bi-arrow-repeat" : "bi-arrow-clockwise"}`}></i>
                    Refresh
                </button>

            </div>

            {/* ALERT MESSAGES */}

            {successMessage && (
                <div className="rc-alert rc-success">
                    <i className="bi bi-check-circle-fill"></i>
                    {successMessage}

                    <button onClick={() => setSuccessMessage("")}>
                        <i className="bi bi-x-lg"></i>
                    </button>
                </div>
            )}

            {errorMessage && (
                <div className="rc-alert rc-error">
                    <i className="bi bi-exclamation-circle-fill"></i>
                    {errorMessage}

                    <button onClick={() => setErrorMessage("")}>
                        <i className="bi bi-x-lg"></i>
                    </button>
                </div>
            )}

            {/* SUMMARY CARDS */}

            <div className="rc-summary-grid">

                <div className="rc-summary-card">
                    <div className="rc-summary-icon blue">
                        <i className="bi bi-car-front-fill"></i>
                    </div>

                    <div>
                        <span>Total Records</span>
                        <h3>{totalRecords}</h3>
                        <small>All registered cars</small>
                    </div>
                </div>

                <div className="rc-summary-card">
                    <div className="rc-summary-icon green">
                        <i className="bi bi-check-circle-fill"></i>
                    </div>

                    <div>
                        <span>Paid Records</span>
                        <h3>{paidRecords}</h3>
                        <small>Payments completed</small>
                    </div>
                </div>

                <div className="rc-summary-card">
                    <div className="rc-summary-icon orange">
                        <i className="bi bi-wallet2"></i>
                    </div>

                    <div>
                        <span>Pending Payments</span>
                        <h3>{pendingPayments}</h3>
                        <small>Awaiting payment</small>
                    </div>
                </div>

                <div className="rc-summary-card">
                    <div className="rc-summary-icon purple">
                        <i className="bi bi-box-arrow-right"></i>
                    </div>

                    <div>
                        <span>Cars Out</span>
                        <h3>{carsOut}</h3>
                        <small>Successfully released</small>
                    </div>
                </div>

            </div>

            {/* RECORDS SECTION */}

            <div className="rc-records-card">

                <div className="rc-records-header">

                    <div>
                        <h4>Vehicle Records</h4>
                        <p>Manage all car wash transactions</p>
                    </div>

                    <div className="rc-record-count">
                        <i className="bi bi-database-fill"></i>
                        {filteredRecords.length} Records
                    </div>

                </div>

                {/* SEARCH */}

                <div className="rc-toolbar">

                    <div className="rc-search-box">

                        <i className="bi bi-search"></i>

                        <input
                            type="text"
                            placeholder="Search plate, model, ticket or service..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                        {searchTerm && (
                            <button onClick={() => setSearchTerm("")}>
                                <i className="bi bi-x-circle"></i>
                            </button>
                        )}

                    </div>

                    <span className="rc-live-status">
                        <span></span>
                        Live Records
                    </span>

                </div>

                {/* TABLE */}

                <div className="rc-table-wrapper">

                    <table className="rc-table">

                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Vehicle</th>
                                <th>Services</th>
                                <th>Ticket No</th>
                                <th>Time In</th>
                                <th>Time Out</th>
                                <th>Total Price</th>
                                <th>Payment</th>
                                <th>Car Out</th>
                            </tr>
                        </thead>

                        <tbody>

                            {isLoading ? (

                                <tr>
                                    <td colSpan="9" className="rc-empty-state">
                                        <div className="rc-loader"></div>
                                        <h5>Loading records...</h5>
                                        <p>Please wait while we fetch car records.</p>
                                    </td>
                                </tr>

                            ) : filteredRecords.length === 0 ? (

                                <tr>
                                    <td colSpan="9" className="rc-empty-state">
                                        <i className="bi bi-car-front"></i>
                                        <h5>No car records found</h5>
                                        <p>
                                            {searchTerm
                                                ? "Try another search keyword."
                                                : "Registered vehicles will appear here."}
                                        </p>
                                    </td>
                                </tr>

                            ) : (

                                filteredRecords.map((record, index) => (

                                    <tr key={record.id}>

                                        <td>{index + 1}</td>

                                        <td>
                                            <div className="rc-vehicle-info">
                                                <div className="rc-vehicle-icon">
                                                    <i className="bi bi-car-front-fill"></i>
                                                </div>

                                                <div>
                                                    <strong>{record.car?.plateNo || "-"}</strong>
                                                    <small>{record.car?.model || "-"}</small>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            {formatServices(record.services)}
                                        </td>

                                        <td>
                                            <span className="rc-ticket">
                                                {record.ticketNo || "-"}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="rc-date">
                                                {formatDateTime(record.timeIn)}
                                            </span>
                                        </td>

                                        <td>
                                            {record.timeOut ? (
                                                <span className="rc-date">
                                                    {formatDateTime(record.timeOut)}
                                                </span>
                                            ) : (
                                                <span className="rc-status pending">
                                                    In Service
                                                </span>
                                            )}
                                        </td>

                                        <td>
                                            <strong className="rc-price">
                                                TSh {formatPrice(record.totalPrice)}
                                            </strong>
                                        </td>

                                        <td>

                                            {record.paid ? (

                                                <span className="rc-status paid">
                                                    <i className="bi bi-check-circle-fill"></i>
                                                    Paid
                                                </span>

                                            ) : (

                                                <button
                                                    className="rc-action-btn payment-btn"
                                                    onClick={() => markAsPaid(record.id)}
                                                    disabled={updatingId === record.id}
                                                >
                                                    {updatingId === record.id ? (
                                                        <span className="rc-button-spinner"></span>
                                                    ) : (
                                                        <i className="bi bi-wallet2"></i>
                                                    )}
                                                    Mark Paid
                                                </button>

                                            )}

                                        </td>

                                        <td>

                                            {record.carOut ? (

                                                <span className="rc-status released">
                                                    <i className="bi bi-check-circle-fill"></i>
                                                    Out
                                                </span>

                                            ) : (

                                                <button
                                                    className="rc-action-btn out-btn"
                                                    onClick={() => markCarOut(record.id)}
                                                    disabled={!record.paid || updatingId === record.id}
                                                    title={!record.paid ? "Payment must be completed first" : "Mark car as out"}
                                                >
                                                    <i className="bi bi-box-arrow-right"></i>
                                                    Car Out
                                                </button>

                                            )}

                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

                </div>

                {/* TABLE FOOTER */}

                <div className="rc-table-footer">

                    <span>
                        Showing <strong>{filteredRecords.length}</strong> of{" "}
                        <strong>{totalRecords}</strong> records
                    </span>

                    <span>
                        <i className="bi bi-shield-check"></i>
                        Secure Reception Management
                    </span>

                </div>

            </div>

        </div>

    );

}

export default ReceptionCars;
