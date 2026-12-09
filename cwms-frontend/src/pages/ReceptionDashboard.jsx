
import React, { useEffect, useState } from "react";
import "../css/receptionDashboard.css";

const API_URL = "http://localhost:8080";

function ReceptionDashboard() {

    const [receptionist, setReceptionist] = useState(null);
    const [services, setServices] = useState([]);

    const [plateNo, setPlateNo] = useState("");
    const [model, setModel] = useState("");
    const [selectedServices, setSelectedServices] = useState([]);

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const token = localStorage.getItem("token");

    useEffect(() => {

        const fetchDashboard = async () => {

            try {

                const response = await fetch(
                    `${API_URL}/cwms/receptionist/dashboard`,
                    {
                        method: "GET",
                        headers: {
                            "Authorization": `Bearer ${token}`,
                            "Content-Type": "application/json"
                        }
                    }
                );

                if (!response.ok) {
                    throw new Error("Failed to load dashboard data");
                }

                const data = await response.json();

                setReceptionist(data.receptionist);
                setServices(data.services || []);

            } catch (error) {

                console.error(error);
                setErrorMessage("Unable to load dashboard information.");

            } finally {

                setIsLoading(false);

            }
        };

        if (token) {
            fetchDashboard();
        } else {
            setErrorMessage("Your session has expired. Please login again.");
            setIsLoading(false);
        }

    }, [token]);

    const formatPrice = (price) => {

        return Number(price || 0).toLocaleString("en-TZ", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    };

    const handleServiceChange = (serviceId) => {

        setSelectedServices((previous) => {

            if (previous.includes(serviceId)) {
                return previous.filter((id) => id !== serviceId);
            }

            return [...previous, serviceId];

        });

    };

    const calculateTotal = () => {

        return services
            .filter((service) =>
                selectedServices.includes(service.id)
            )
            .reduce(
                (total, service) => total + Number(service.price || 0),
                0
            );

    };

    const handleSubmit = async (event) => {

        event.preventDefault();

        setSuccessMessage("");
        setErrorMessage("");

        if (!plateNo.trim() || !model.trim()) {
            setErrorMessage("Please enter car plate number and model.");
            return;
        }

        if (selectedServices.length === 0) {
            setErrorMessage("Please select at least one service.");
            return;
        }

        setIsSaving(true);

        try {

            const response = await fetch(
                `${API_URL}/cwms/receptionist/cars`,
                {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        plateNo: plateNo.trim().toUpperCase(),
                        model: model.trim(),
                        serviceIds: selectedServices
                    })
                }
            );

            const responseText = await response.text();

            if (!response.ok) {
                throw new Error(
                    responseText || "Failed to register car."
                );
            }

            setSuccessMessage(
                responseText || "Car registered successfully!"
            );

            setPlateNo("");
            setModel("");
            setSelectedServices([]);

        } catch (error) {

            console.error(error);
            setErrorMessage(error.message || "Something went wrong.");

        } finally {

            setIsSaving(false);

        }

    };

    const clearMessages = () => {
        setSuccessMessage("");
        setErrorMessage("");
    };

    if (isLoading) {

        return (
            <div className="reception-loading">
                <div className="spinner-border text-primary"></div>
                <p>Loading receptionist dashboard...</p>
            </div>
        );

    }

    return (

        <div className="reception-content">

            {/* PAGE TITLE */}
            <div className="reception-page-heading">

                <div>
                    <h2>Dashboard</h2>
                    <p>Register new cars and manage car wash services.</p>
                </div>

                <div className="reception-date">
                    <i className="bi bi-calendar3"></i>
                    {new Date().toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric"
                    })}
                </div>

            </div>

            {/* WELCOME CARD */}
            <div className="reception-welcome-card">

                <div className="reception-welcome-text">
                    <span>WELCOME BACK</span>

                    <h3>
                        Hello, {
                            receptionist?.name ||
                            receptionist?.fullName ||
                            "Receptionist"
                        }!
                    </h3>

                    <p>
                        Manage incoming vehicles and register
                        car wash services with ease.
                    </p>
                </div>

                <div className="reception-welcome-icon">
                    <i className="bi bi-car-front-fill"></i>
                </div>

            </div>

            {/* MESSAGES */}
            {successMessage && (
                <div className="reception-alert reception-alert-success">
                    <i className="bi bi-check-circle-fill"></i>
                    <span>{successMessage}</span>

                    <button type="button" onClick={clearMessages}>
                        <i className="bi bi-x-lg"></i>
                    </button>
                </div>
            )}

            {errorMessage && (
                <div className="reception-alert reception-alert-error">
                    <i className="bi bi-exclamation-circle-fill"></i>
                    <span>{errorMessage}</span>

                    <button type="button" onClick={clearMessages}>
                        <i className="bi bi-x-lg"></i>
                    </button>
                </div>
            )}

            {/* REGISTRATION */}
            <div className="reception-register-card">

                <div className="reception-section-heading">

                    <div className="reception-section-icon">
                        <i className="bi bi-plus-circle-fill"></i>
                    </div>

                    <div>
                        <h4>Register New Car</h4>
                        <p>Enter vehicle details and select required services.</p>
                    </div>

                </div>

                <form onSubmit={handleSubmit}>

                    {/* CAR INFORMATION */}
                    <div className="reception-form-section">

                        <h5>
                            <i className="bi bi-car-front"></i>
                            Car Information
                        </h5>

                        <div className="reception-form-grid">

                            <div className="reception-form-group">
                                <label htmlFor="plateNo">
                                    Plate Number <span>*</span>
                                </label>

                                <input
                                    type="text"
                                    id="plateNo"
                                    placeholder="e.g. T 123 ABC"
                                    value={plateNo}
                                    onChange={(e) => setPlateNo(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="reception-form-group">
                                <label htmlFor="model">
                                    Car Model <span>*</span>
                                </label>

                                <input
                                    type="text"
                                    id="model"
                                    placeholder="e.g. Toyota IST"
                                    value={model}
                                    onChange={(e) => setModel(e.target.value)}
                                    required
                                />
                            </div>

                        </div>

                    </div>

                    {/* SERVICES */}
                    <div className="reception-form-section">

                        <div className="reception-services-heading">
                            <div>
                                <h5>
                                    <i className="bi bi-stars"></i>
                                    Available Services
                                </h5>

                                <p>Select one or more services for this car.</p>
                            </div>

                            <span className="reception-service-count">
                                {selectedServices.length} Selected
                            </span>
                        </div>

                        {services.length === 0 ? (

                            <div className="reception-no-services">
                                <i className="bi bi-info-circle"></i>
                                No services are currently available.
                            </div>

                        ) : (

                            <div className="reception-services-grid">

                                {services.map((service) => (

                                    <label
                                        key={service.id}
                                        className={`reception-service-option ${
                                            selectedServices.includes(service.id)
                                                ? "selected"
                                                : ""
                                        }`}
                                    >

                                        <input
                                            type="checkbox"
                                            checked={selectedServices.includes(service.id)}
                                            onChange={() =>
                                                handleServiceChange(service.id)
                                            }
                                        />

                                        <span className="reception-custom-checkbox">
                                            <i className="bi bi-check"></i>
                                        </span>

                                        <span className="reception-service-details">
                                            <strong>{service.serviceName}</strong>
                                            <small>
                                                TSh {formatPrice(service.price)}
                                            </small>
                                        </span>

                                    </label>

                                ))}

                            </div>

                        )}

                    </div>

                    {/* TOTAL */}
                    <div className="reception-total-section">

                        <div>
                            <span>Total Service Cost</span>
                            <small>
                                {selectedServices.length} service(s) selected
                            </small>
                        </div>

                        <strong>
                            TSh {formatPrice(calculateTotal())}
                        </strong>

                    </div>

                    {/* BUTTON */}
                    <div className="reception-form-footer">

                        <button
                            type="button"
                            className="reception-reset-btn"
                            onClick={() => {
                                setPlateNo("");
                                setModel("");
                                setSelectedServices([]);
                                clearMessages();
                            }}
                            disabled={isSaving}
                        >
                            <i className="bi bi-arrow-counterclockwise"></i>
                            Clear Form
                        </button>

                        <button
                            type="submit"
                            className="reception-submit-btn"
                            disabled={isSaving || services.length === 0}
                        >
                            {isSaving ? (
                                <>
                                    <span className="spinner-border spinner-border-sm"></span>
                                    Registering...
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-check-circle-fill"></i>
                                    Register Car
                                </>
                            )}
                        </button>

                    </div>

                </form>

            </div>

        </div>

    );

}

export default ReceptionDashboard;
