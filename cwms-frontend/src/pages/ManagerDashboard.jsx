
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function ManagerDashboard() {

    const navigate = useNavigate();

    const [dashboardData, setDashboardData] = useState({
        manager: null,
        records: [],
        receptionists: [],
        services: [],
    });

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    // =========================================
    // FETCH DASHBOARD DATA
    // =========================================

    useEffect(() => {

        const fetchDashboard = async () => {

            const token = localStorage.getItem('token');

            if (!token) {
                navigate('/login');
                return;
            }

            try {

                const response = await fetch(
                    'http://localhost:8080/cwms/manager/dashboard',
                    {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        },
                    }
                );

                if (response.status === 401 || response.status === 403) {

                    localStorage.removeItem('token');
                    localStorage.removeItem('email');
                    localStorage.removeItem('role');

                    navigate('/login');
                    return;
                }

                if (!response.ok) {
                    throw new Error('Failed to load dashboard data.');
                }

                const data = await response.json();

                setDashboardData({
                    manager: data.manager || null,
                    records: data.records || [],
                    receptionists: data.receptionists || [],
                    services: data.services || [],
                });

            } catch (err) {

                console.error('Dashboard error:', err);
                setError(err.message);

            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboard();

    }, [navigate]);


    // =========================================
    // DASHBOARD DATA
    // =========================================

    const manager = dashboardData.manager;
    const records = dashboardData.records;
    const receptionists = dashboardData.receptionists;
    const services = dashboardData.services;

    const managerName = manager?.name || 'Manager';

    // Show only the latest 3 records
    const recentRecords = records.slice(0, 3);

    // Dashboard statistics
    const activeCars = records.filter(
        record => !record.carOut
    ).length;

    const paidRecords = records.filter(
        record => record.paid
    ).length;


    // =========================================
    // FORMAT DATE
    // =========================================

    const formatDate = (dateValue) => {

        if (!dateValue) return 'N/A';

        return new Date(dateValue).toLocaleString('en-TZ', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };


    // =========================================
    // FORMAT PRICE
    // =========================================

    const formatPrice = (price) => {

        return `TZS ${Number(price || 0).toLocaleString('en-TZ')}`;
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

                    <h5>Preparing your dashboard</h5>

                    <p>Please wait while we load your information...</p>

                </div>

            </div>

        );
    }


    // =========================================
    // DASHBOARD CONTENT
    // =========================================

    return (

        <>

            {/* ERROR MESSAGE */}

            {error && (

                <div className="alert alert-danger manager-alert">

                    <i className="bi bi-exclamation-circle-fill me-2"></i>

                    {error}

                </div>

            )}


            {/* WELCOME SECTION */}

            <section className="dashboard-welcome">

                <div className="welcome-content">

                    <span className="welcome-label">
                        MANAGEMENT CENTER
                    </span>

                    <h2>
                        Welcome back, {managerName.split(' ')[0]}!
                    </h2>

                    <p>
                        Here's what's happening in your car wash business today.
                    </p>

                </div>

                <div className="welcome-icon">
                    <i className="bi bi-car-front-fill"></i>
                </div>

            </section>


            {/* =====================================
                STATISTICS
            ====================================== */}

            <section className="dashboard-stats">

                <div className="stat-card">

                    <div className="stat-icon blue">
                        <i className="bi bi-car-front-fill"></i>
                    </div>

                    <div className="stat-information">
                        <span>Total Records</span>
                        <strong>{records.length}</strong>
                        <small>Registered car records</small>
                    </div>

                </div>


                <div className="stat-card">

                    <div className="stat-icon green">
                        <i className="bi bi-people-fill"></i>
                    </div>

                    <div className="stat-information">
                        <span>Receptionists</span>
                        <strong>{receptionists.length}</strong>
                        <small>Registered staff members</small>
                    </div>

                </div>


                <div className="stat-card">

                    <div className="stat-icon orange">
                        <i className="bi bi-clock-history"></i>
                    </div>

                    <div className="stat-information">
                        <span>Active Cars</span>
                        <strong>{activeCars}</strong>
                        <small>Currently being serviced</small>
                    </div>

                </div>


                <div className="stat-card">

                    <div className="stat-icon purple">
                        <i className="bi bi-cash-stack"></i>
                    </div>

                    <div className="stat-information">
                        <span>Paid Records</span>
                        <strong>{paidRecords}</strong>
                        <small>Completed payments</small>
                    </div>

                </div>

            </section>


            {/* =====================================
                RECENT CAR RECORDS
            ====================================== */}

            <section className="dashboard-section records-section">

                <div className="section-header">

                    <div className="section-heading">

                        <div className="section-title-icon">
                            <i className="bi bi-car-front-fill"></i>
                        </div>

                        <div>
                            <h5>Recent Car Records</h5>

                            <small>
                                Showing latest {recentRecords.length} of {records.length} records
                            </small>
                        </div>

                    </div>

                    <Link
                        to="/manager/cars"
                        className="btn btn-primary btn-sm"
                    >
                        View All
                        <i className="bi bi-arrow-right"></i>
                    </Link>

                </div>


                <div className="table-responsive mt-4">

                    <table className="table manager-table">

                        <thead>
                            <tr>
                                <th>Plate No</th>
                                <th>Model</th>
                                <th>Ticket No</th>
                                <th>Services</th>
                                <th>Time In</th>
                                <th>Time Out</th>
                                <th>Total Price</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            {recentRecords.length === 0 ? (

                                <tr>
                                    <td colSpan="8">

                                        <div className="manager-empty-state">

                                            <div className="empty-state-icon">
                                                <i className="bi bi-car-front"></i>
                                            </div>

                                            <strong>No car records yet</strong>

                                            <p>
                                                Car wash activities will appear here
                                                once records are registered.
                                            </p>

                                        </div>

                                    </td>
                                </tr>

                            ) : (

                                recentRecords.map((record) => (

                                    <tr key={record.id}>

                                        <td>
                                            <strong>
                                                {record.car?.plateNo?.trim() || 'N/A'}
                                            </strong>
                                        </td>

                                        <td>
                                            {record.car?.model || 'N/A'}
                                        </td>

                                        <td>
                                            {record.ticketNo || 'N/A'}
                                        </td>

                                        <td>
                                            {record.services?.length > 0 ? (
                                                record.services.map((service) => (
                                                    <span
                                                        key={service.id}
                                                        className="d-block"
                                                    >
                                                        {service.serviceName}
                                                    </span>
                                                ))
                                            ) : (
                                                'No services'
                                            )}
                                        </td>

                                        <td>
                                            {formatDate(record.timeIn)}
                                        </td>

                                        <td>
                                            {formatDate(record.timeOut)}
                                        </td>

                                        <td>
                                            <strong>
                                                {formatPrice(record.totalPrice)}
                                            </strong>
                                        </td>

                                        <td>
                                            <span className={`badge ${
                                                record.carOut
                                                    ? 'bg-success'
                                                    : 'bg-warning text-dark'
                                            }`}>
                                                {record.carOut
                                                    ? 'Car Out'
                                                    : 'In Service'}
                                            </span>
                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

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

export default ManagerDashboard;
