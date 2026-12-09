
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../css/carRecords.css';

function CarRecords() {

    const navigate = useNavigate();

    const [records, setRecords] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const [search, setSearch] = useState('');
    const [paymentFilter, setPaymentFilter] = useState('all');
    const [carFilter, setCarFilter] = useState('all');
    const [dateFilter, setDateFilter] = useState('');

    const [selectedRecord, setSelectedRecord] = useState(null);

    // =========================================
    // FETCH CAR RECORDS
    // =========================================

    const fetchRecords = async () => {

        const token = localStorage.getItem('token');

        if (!token) {
            navigate('/login');
            return;
        }

        setIsLoading(true);
        setError('');

        try {

            const response = await fetch(
                'http://localhost:8080/cwms/manager/cars',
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
                throw new Error('Failed to load car records.');
            }

            const data = await response.json();

            setRecords(Array.isArray(data) ? data : []);

        } catch (err) {

            console.error('Car records error:', err);
            setError(err.message);

        } finally {
            setIsLoading(false);
        }
    };


    useEffect(() => {
        fetchRecords();
    }, []);


    // =========================================
    // FORMAT FUNCTIONS
    // =========================================

    const formatDate = (dateValue) => {

        if (!dateValue) return '--';

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) return '--';

        return date.toLocaleString('en-TZ', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };


    const formatPrice = (price) => {

        return new Intl.NumberFormat('en-TZ', {
            style: 'currency',
            currency: 'TZS',
            maximumFractionDigits: 0,
        }).format(price || 0);
    };


    // =========================================
    // STATISTICS
    // =========================================

    const totalRecords = records.length;

    const inService = records.filter(
        record => !record.carOut
    ).length;

    const paidRecords = records.filter(
        record => record.paid
    ).length;

    const unpaidRecords = records.filter(
        record => !record.paid
    ).length;


    // =========================================
    // SEARCH AND FILTER
    // =========================================

    const filteredRecords = useMemo(() => {

        return records.filter(record => {

            const plateNo = record.car?.plateNo || '';
            const ticketNo = record.ticketNo || '';

            const matchesSearch =
                plateNo.toLowerCase().includes(search.toLowerCase()) ||
                ticketNo.toLowerCase().includes(search.toLowerCase());

            const matchesPayment =
                paymentFilter === 'all' ||
                (paymentFilter === 'paid' && record.paid) ||
                (paymentFilter === 'unpaid' && !record.paid);

            const matchesCarStatus =
                carFilter === 'all' ||
                (carFilter === 'in-service' && !record.carOut) ||
                (carFilter === 'car-out' && record.carOut);

            const recordDate = record.timeIn
                ? record.timeIn.substring(0, 10)
                : '';

            const matchesDate =
                !dateFilter || recordDate === dateFilter;

            return (
                matchesSearch &&
                matchesPayment &&
                matchesCarStatus &&
                matchesDate
            );

        });

    }, [records, search, paymentFilter, carFilter, dateFilter]);


    // =========================================
    // LOADING
    // =========================================

    if (isLoading) {

        return (
            <div className="car-records-loading">

                <div className="spinner-border text-primary"></div>

                <h5>Loading Car Records</h5>

                <p>Please wait while we retrieve car records...</p>

            </div>
        );
    }


    // =========================================
    // MAIN CONTENT
    // =========================================

    return (

        <div className="car-records-page">

            {/* PAGE HEADING */}

            <section className="car-records-heading">

                <div>
                    <span className="car-records-label">
                        MANAGEMENT CENTER
                    </span>

                    <h2>Car Records</h2>

                    <p>
                        Monitor, search and manage all car wash activities.
                    </p>
                </div>

                <button
                    type="button"
                    className="records-refresh-btn"
                    onClick={fetchRecords}
                >
                    <i className="bi bi-arrow-clockwise"></i>
                    Refresh Records
                </button>

            </section>


            {/* ERROR MESSAGE */}

            {error && (

                <div className="alert alert-danger">
                    <i className="bi bi-exclamation-circle-fill me-2"></i>
                    {error}
                </div>

            )}


            {/* STATISTICS */}

            <section className="records-statistics">

                <div className="record-stat-card">

                    <div className="record-stat-icon blue">
                        <i className="bi bi-car-front-fill"></i>
                    </div>

                    <div>
                        <span>Total Records</span>
                        <strong>{totalRecords}</strong>
                        <small>All registered records</small>
                    </div>

                </div>


                <div className="record-stat-card">

                    <div className="record-stat-icon orange">
                        <i className="bi bi-clock-history"></i>
                    </div>

                    <div>
                        <span>In Service</span>
                        <strong>{inService}</strong>
                        <small>Cars not yet checked out</small>
                    </div>

                </div>


                <div className="record-stat-card">

                    <div className="record-stat-icon green">
                        <i className="bi bi-check-circle-fill"></i>
                    </div>

                    <div>
                        <span>Paid Records</span>
                        <strong>{paidRecords}</strong>
                        <small>Payments completed</small>
                    </div>

                </div>


                <div className="record-stat-card">

                    <div className="record-stat-icon red">
                        <i className="bi bi-wallet2"></i>
                    </div>

                    <div>
                        <span>Unpaid Records</span>
                        <strong>{unpaidRecords}</strong>
                        <small>Payments pending</small>
                    </div>

                </div>

            </section>


            {/* RECORDS TABLE SECTION */}

            <section className="records-table-section">

                <div className="records-section-heading">

                    <div>
                        <h5>All Car Wash Records</h5>

                        <p>
                            View and track registered vehicles and their services.
                        </p>
                    </div>

                    <span className="records-count">
                        {filteredRecords.length} Records
                    </span>

                </div>


                {/* SEARCH AND FILTERS */}

                <div className="records-toolbar">

                    <div className="records-search">

                        <i className="bi bi-search"></i>

                        <input
                            type="text"
                            placeholder="Search plate number or ticket..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                    </div>


                    <select
                        value={paymentFilter}
                        onChange={(e) => setPaymentFilter(e.target.value)}
                    >
                        <option value="all">All Payments</option>
                        <option value="paid">Paid</option>
                        <option value="unpaid">Unpaid</option>
                    </select>


                    <select
                        value={carFilter}
                        onChange={(e) => setCarFilter(e.target.value)}
                    >
                        <option value="all">All Car Status</option>
                        <option value="in-service">In Service</option>
                        <option value="car-out">Car Out</option>
                    </select>


                    <input
                        type="date"
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                    />

                </div>


                {/* TABLE */}

                <div className="table-responsive">

                    <table className="table car-records-table">

                        <thead>
                            <tr>
                                <th>Vehicle</th>
                                <th>Ticket Number</th>
                                <th>Services</th>
                                <th>Time In</th>
                                <th>Time Out</th>
                                <th>Total Price</th>
                                <th>Payment</th>
                                <th>Car Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>


                        <tbody>

                            {filteredRecords.length === 0 ? (

                                <tr>
                                    <td colSpan="9">

                                        <div className="records-empty-state">

                                            <i className="bi bi-car-front"></i>

                                            <h6>No Records Found</h6>

                                            <p>
                                                No car records match your search or filters.
                                            </p>

                                        </div>

                                    </td>
                                </tr>

                            ) : (

                                filteredRecords.map(record => (

                                    <tr key={record.id}>

                                        <td>
                                            <div className="record-vehicle">

                                                <div className="vehicle-icon">
                                                    <i className="bi bi-car-front-fill"></i>
                                                </div>

                                                <div>
                                                    <strong>
                                                        {record.car?.plateNo || '--'}
                                                    </strong>

                                                    <small>
                                                        {record.car?.model || 'Unknown Model'}
                                                    </small>
                                                </div>

                                            </div>
                                        </td>


                                        <td>
                                            <span className="ticket-number">
                                                {record.ticketNo || '--'}
                                            </span>
                                        </td>


                                        <td>
                                            <div className="record-services">

                                                {(record.services || []).map(service => (
                                                    <span key={service.id}>
                                                        {service.serviceName}
                                                    </span>
                                                ))}

                                            </div>
                                        </td>


                                        <td>{formatDate(record.timeIn)}</td>

                                        <td>{formatDate(record.timeOut)}</td>

                                        <td>
                                            <strong className="record-price">
                                                {formatPrice(record.totalPrice)}
                                            </strong>
                                        </td>


                                        <td>
                                            <span className={
                                                record.paid
                                                    ? 'record-status paid'
                                                    : 'record-status unpaid'
                                            }>
                                                {record.paid ? 'Paid' : 'Unpaid'}
                                            </span>
                                        </td>


                                        <td>
                                            <span className={
                                                record.carOut
                                                    ? 'record-status car-out'
                                                    : 'record-status in-service'
                                            }>
                                                {record.carOut ? 'Car Out' : 'In Service'}
                                            </span>
                                        </td>


                                        <td>
                                            <button
                                                type="button"
                                                className="record-view-btn"
                                                onClick={() => setSelectedRecord(record)}
                                                title="View record details"
                                            >
                                                <i className="bi bi-eye"></i>
                                            </button>
                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

                </div>

            </section>


            {/* RECORD DETAILS MODAL */}

            {selectedRecord && (

                <div
                    className="record-modal-overlay"
                    onClick={() => setSelectedRecord(null)}
                >

                    <div
                        className="record-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="record-modal-header">

                            <div>
                                <span>CAR RECORD DETAILS</span>
                                <h4>{selectedRecord.ticketNo}</h4>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedRecord(null)}
                            >
                                <i className="bi bi-x-lg"></i>
                            </button>

                        </div>


                        <div className="record-modal-body">

                            <div className="modal-vehicle-info">

                                <div className="vehicle-icon">
                                    <i className="bi bi-car-front-fill"></i>
                                </div>

                                <div>
                                    <h5>
                                        {selectedRecord.car?.plateNo || '--'}
                                    </h5>

                                    <p>
                                        {selectedRecord.car?.model || 'Unknown Model'}
                                    </p>
                                </div>

                            </div>


                            <div className="modal-detail-grid">

                                <div>
                                    <span>Ticket Number</span>
                                    <strong>{selectedRecord.ticketNo || '--'}</strong>
                                </div>

                                <div>
                                    <span>Total Price</span>
                                    <strong>{formatPrice(selectedRecord.totalPrice)}</strong>
                                </div>

                                <div>
                                    <span>Time In</span>
                                    <strong>{formatDate(selectedRecord.timeIn)}</strong>
                                </div>

                                <div>
                                    <span>Time Out</span>
                                    <strong>{formatDate(selectedRecord.timeOut)}</strong>
                                </div>

                                <div>
                                    <span>Payment Status</span>
                                    <strong>
                                        {selectedRecord.paid ? 'Paid' : 'Unpaid'}
                                    </strong>
                                </div>

                                <div>
                                    <span>Car Status</span>
                                    <strong>
                                        {selectedRecord.carOut ? 'Car Out' : 'In Service'}
                                    </strong>
                                </div>

                            </div>


                            <div className="modal-services">

                                <h6>Selected Services</h6>

                                {(selectedRecord.services || []).length === 0 ? (

                                    <p>No services found.</p>

                                ) : (

                                    selectedRecord.services.map(service => (

                                        <div key={service.id}>

                                            <span>{service.serviceName}</span>

                                            <strong>
                                                {formatPrice(service.price)}
                                            </strong>

                                        </div>

                                    ))

                                )}

                            </div>

                        </div>


                        <div className="record-modal-footer">

                            <button
                                type="button"
                                onClick={() => setSelectedRecord(null)}
                            >
                                Close
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}

export default CarRecords;
