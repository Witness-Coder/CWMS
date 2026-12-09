
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../css/managerReports.css';

const API_URL = 'http://localhost:8080/cwms/manager/report/pdf';

// ==========================================
// GET LOCAL DATE
// ==========================================

const getToday = () => {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};


// ==========================================
// GET CURRENT ISO WEEK
// ==========================================

const getCurrentWeek = () => {
    const date = new Date();

    const utcDate = new Date(Date.UTC(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
    ));

    const day = utcDate.getUTCDay() || 7;

    utcDate.setUTCDate(utcDate.getUTCDate() + 4 - day);

    const yearStart = new Date(Date.UTC(
        utcDate.getUTCFullYear(), 0, 1
    ));

    const weekNumber = Math.ceil(
        (((utcDate - yearStart) / 86400000) + 1) / 7
    );

    return `${utcDate.getUTCFullYear()}-W${String(weekNumber).padStart(2, '0')}`;
};


const getCurrentMonth = () => getToday().slice(0, 7);


// ==========================================
// MANAGER REPORTS COMPONENT
// ==========================================

function ManagerReports() {

    const navigate = useNavigate();

    const today = getToday();
    const currentWeek = getCurrentWeek();
    const currentMonth = getCurrentMonth();
    const currentYear = new Date().getFullYear();

    const [showModal, setShowModal] = useState(false);

    const [reportType, setReportType] = useState('');

    const [dailyDate, setDailyDate] = useState('');
    const [weeklyDate, setWeeklyDate] = useState('');
    const [monthlyDate, setMonthlyDate] = useState('');

    const [yearlyYear, setYearlyYear] = useState(
        String(currentYear)
    );

    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const [error, setError] = useState('');
    const [generating, setGenerating] = useState(false);


    // ==========================================
    // OPEN MODAL
    // ==========================================

    const openModal = () => {

        setReportType('');

        setDailyDate('');
        setWeeklyDate('');
        setMonthlyDate('');

        setYearlyYear(String(currentYear));

        setStartDate('');
        setEndDate('');

        setError('');

        setShowModal(true);
    };


    // ==========================================
    // CLOSE MODAL
    // ==========================================

    const closeModal = () => {

        if (generating) return;

        setShowModal(false);
        setError('');
    };


    // ==========================================
    // GENERATE REPORT
    // ==========================================

    const generateReport = async () => {

        setError('');

        if (!reportType) {

            setError('Please select a report type.');
            return;
        }

        const params = new URLSearchParams();

        params.append('type', reportType);


        // ======================================
        // DAILY REPORT
        // ======================================

        if (reportType === 'daily') {

            if (!dailyDate) {

                setError('Please select a date.');
                return;
            }

            if (dailyDate > today) {

                setError('You cannot select a future date.');
                return;
            }

            params.append('date', dailyDate);
        }


        // ======================================
        // WEEKLY REPORT
        // ======================================

        else if (reportType === 'weekly') {

            if (!weeklyDate) {

                setError('Please select a week.');
                return;
            }

            if (weeklyDate > currentWeek) {

                setError('You cannot select a future week.');
                return;
            }

            params.append('week', weeklyDate);
        }


        // ======================================
        // MONTHLY REPORT
        // ======================================

        else if (reportType === 'monthly') {

            if (!monthlyDate) {

                setError('Please select a month.');
                return;
            }

            if (monthlyDate > currentMonth) {

                setError('You cannot select a future month.');
                return;
            }

            params.append('month', monthlyDate);
        }


        // ======================================
        // YEARLY REPORT
        // ======================================

        else if (reportType === 'yearly') {

            if (!yearlyYear) {

                setError('Please select a year.');
                return;
            }

            const selectedYear = Number(yearlyYear);

            if (
                !Number.isInteger(selectedYear) ||
                selectedYear < 2000 ||
                selectedYear > currentYear
            ) {

                setError('Please select a valid year.');
                return;
            }

            params.append('year', yearlyYear);
        }


        // ======================================
        // ALL-TIME REPORT
        // ======================================

        else if (reportType === 'all') {

            // No date parameters are required.
            // Backend will return all car wash records.

        }


        // ======================================
        // DATE INTERVAL REPORT
        // ======================================

        else if (reportType === 'interval') {

            if (!startDate || !endDate) {

                setError(
                    'Please select both start date and end date.'
                );

                return;
            }

            if (startDate > endDate) {

                setError(
                    'Start date cannot be after end date.'
                );

                return;
            }

            if (startDate > today || endDate > today) {

                setError(
                    'You cannot select a future date.'
                );

                return;
            }

            params.append('startDate', startDate);
            params.append('endDate', endDate);
        }


        // ======================================
        // GET JWT TOKEN
        // ======================================

        const token = localStorage.getItem('token');

        if (!token) {

            localStorage.removeItem('email');
            localStorage.removeItem('role');

            navigate('/login');
            return;
        }


        // ======================================
        // SEND REQUEST TO BACKEND
        // ======================================

        try {

            setGenerating(true);

            const response = await fetch(
                `${API_URL}?${params.toString()}`,
                {
                    method: 'GET',

                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );


            // ==================================
            // AUTHENTICATION ERRORS
            // ==================================

            if (
                response.status === 401 ||
                response.status === 403
            ) {

                localStorage.removeItem('token');
                localStorage.removeItem('email');
                localStorage.removeItem('role');

                navigate('/login');

                return;
            }


            // ==================================
            // OTHER ERRORS
            // ==================================

            if (!response.ok) {

                const errorText = await response.text();

                throw new Error(
                    errorText || 'Failed to generate report.'
                );
            }


            // ==================================
            // RECEIVE PDF
            // ==================================

            const blob = await response.blob();

            if (blob.size === 0) {

                throw new Error(
                    'The generated report is empty.'
                );
            }

            const pdfUrl = window.URL.createObjectURL(blob);

            const newWindow = window.open(pdfUrl, '_blank');

            if (!newWindow) {

                window.URL.revokeObjectURL(pdfUrl);

                throw new Error(
                    'Your browser blocked the PDF window. Please allow pop-ups and try again.'
                );
            }

            setShowModal(false);

            // Release temporary PDF URL
            setTimeout(() => {
                window.URL.revokeObjectURL(pdfUrl);
            }, 60000);


        } catch (err) {

            console.error(
                'Report generation error:',
                err
            );

            setError(
                err.message ||
                'Something went wrong while generating the report.'
            );

        } finally {

            setGenerating(false);
        }
    };


    // ==========================================
    // COMPONENT UI
    // ==========================================

    return (

        <div className="manager-reports-page">


            {/* ==================================
                PAGE HEADER
            ================================== */}

            <div className="reports-page-header">

                <div>

                    <span className="reports-eyebrow">
                        MANAGEMENT
                    </span>

                    <h2>Reports</h2>

                    <p>
                        Generate and download your car wash business reports.
                    </p>

                </div>


                <button
                    className="primary-btn reports-generate-btn"
                    onClick={openModal}
                >

                    <i className="bi bi-file-earmark-pdf-fill me-2"></i>

                    Generate Report

                </button>

            </div>


            {/* ==================================
                REPORT INFORMATION
            ================================== */}

            <div className="reports-intro-card">

                <div className="reports-intro-icon">

                    <i className="bi bi-file-earmark-bar-graph"></i>

                </div>


                <div>

                    <h5>Business Reports</h5>

                    <p>
                        Generate PDF reports to review car wash activities
                        over a selected day, week, month, year, or the entire
                        business history.
                    </p>

                </div>

            </div>


            {/* ==================================
                REPORT TYPES
            ================================== */}

            <div className="reports-types-grid">


                {/* DAILY */}

                <div className="report-type-card">

                    <div className="report-type-icon daily-icon">

                        <i className="bi bi-calendar-day"></i>

                    </div>

                    <h6>Daily Report</h6>

                    <p>
                        View records for a specific day.
                    </p>

                </div>


                {/* WEEKLY */}

                <div className="report-type-card">

                    <div className="report-type-icon weekly-icon">

                        <i className="bi bi-calendar-week"></i>

                    </div>

                    <h6>Weekly Report</h6>

                    <p>
                        Review activities for a selected week.
                    </p>

                </div>


                {/* MONTHLY */}

                <div className="report-type-card">

                    <div className="report-type-icon monthly-icon">

                        <i className="bi bi-calendar-month"></i>

                    </div>

                    <h6>Monthly Report</h6>

                    <p>
                        Review activities for a selected month.
                    </p>

                </div>


                {/* YEARLY */}

                <div className="report-type-card">

                    <div className="report-type-icon yearly-icon">

                        <i className="bi bi-calendar3"></i>

                    </div>

                    <h6>Yearly Report</h6>

                    <p>
                        Review all car wash activities for a selected year.
                    </p>

                </div>


                {/* ALL TIME */}

                <div className="report-type-card">

                    <div className="report-type-icon all-time-icon">

                        <i className="bi bi-infinity"></i>

                    </div>

                    <h6>All-Time Report</h6>

                    <p>
                        View all records from the beginning of the business.
                    </p>

                </div>


                {/* DATE INTERVAL */}

                <div className="report-type-card">

                    <div className="report-type-icon interval-icon">

                        <i className="bi bi-calendar-range"></i>

                    </div>

                    <h6>Date Interval</h6>

                    <p>
                        Generate a report between two selected dates.
                    </p>

                </div>

            </div>


            {/* ==================================
                REPORT MODAL
            ================================== */}

            {showModal && (

                <div
                    className="report-modal-overlay"
                    onClick={closeModal}
                >

                    <div
                        className="report-modal"
                        onClick={(e) => e.stopPropagation()}
                    >


                        {/* MODAL HEADER */}

                        <div className="report-modal-header">

                            <div>

                                <h5>

                                    <i className="bi bi-file-earmark-pdf-fill me-2"></i>

                                    Generate Report

                                </h5>

                                <small>
                                    Select the type of report you want
                                </small>

                            </div>


                            <button
                                type="button"
                                className="report-modal-close"
                                onClick={closeModal}
                                disabled={generating}
                            >

                                <i className="bi bi-x-lg"></i>

                            </button>

                        </div>


                        {/* MODAL BODY */}

                        <div className="report-modal-body">


                            {/* REPORT TYPE SELECT */}

                            <div className="mb-4">

                                <label className="form-label">
                                    Report Type
                                </label>


                                <select
                                    className="form-select"
                                    value={reportType}
                                    onChange={(e) => {

                                        setReportType(e.target.value);
                                        setError('');

                                    }}
                                    disabled={generating}
                                >

                                    <option value="">
                                        -- Select Report Type --
                                    </option>

                                    <option value="daily">
                                        Daily Report
                                    </option>

                                    <option value="weekly">
                                        Weekly Report
                                    </option>

                                    <option value="monthly">
                                        Monthly Report
                                    </option>

                                    <option value="yearly">
                                        Yearly Report
                                    </option>

                                    <option value="all">
                                        All-Time Report
                                    </option>

                                    <option value="interval">
                                        Date Interval
                                    </option>

                                </select>

                            </div>


                            {/* ==================================
                                DAILY REPORT FIELD
                            ================================== */}

                            {reportType === 'daily' && (

                                <div className="report-fields">

                                    <label className="form-label">
                                        Select Date
                                    </label>

                                    <input
                                        type="date"
                                        className="form-control"
                                        value={dailyDate}
                                        max={today}
                                        disabled={generating}
                                        onChange={(e) =>
                                            setDailyDate(e.target.value)
                                        }
                                    />

                                </div>

                            )}


                            {/* ==================================
                                WEEKLY REPORT FIELD
                            ================================== */}

                            {reportType === 'weekly' && (

                                <div className="report-fields">

                                    <label className="form-label">
                                        Select Week
                                    </label>

                                    <input
                                        type="week"
                                        className="form-control"
                                        value={weeklyDate}
                                        max={currentWeek}
                                        disabled={generating}
                                        onChange={(e) =>
                                            setWeeklyDate(e.target.value)
                                        }
                                    />

                                </div>

                            )}


                            {/* ==================================
                                MONTHLY REPORT FIELD
                            ================================== */}

                            {reportType === 'monthly' && (

                                <div className="report-fields">

                                    <label className="form-label">
                                        Select Month
                                    </label>

                                    <input
                                        type="month"
                                        className="form-control"
                                        value={monthlyDate}
                                        max={currentMonth}
                                        disabled={generating}
                                        onChange={(e) =>
                                            setMonthlyDate(e.target.value)
                                        }
                                    />

                                </div>

                            )}


                            {/* ==================================
                                YEARLY REPORT FIELD
                            ================================== */}

                            {reportType === 'yearly' && (

                                <div className="report-fields">

                                    <label className="form-label">
                                        Select Year
                                    </label>

                                    <input
                                        type="number"
                                        className="form-control"
                                        value={yearlyYear}
                                        min="2000"
                                        max={currentYear}
                                        disabled={generating}
                                        placeholder="Enter year"
                                        onChange={(e) =>
                                            setYearlyYear(e.target.value)
                                        }
                                    />

                                    <small className="text-muted">
                                        Select the year you want to generate a report for.
                                    </small>

                                </div>

                            )}


                            {/* ==================================
                                ALL-TIME REPORT INFORMATION
                            ================================== */}

                            {reportType === 'all' && (

                                <div className="report-fields">

                                    <div className="alert alert-info mb-0">

                                        <i className="bi bi-info-circle-fill me-2"></i>

                                        This report will include all car wash
                                        records available in the system,
                                        from the beginning of the business.

                                    </div>

                                </div>

                            )}


                            {/* ==================================
                                DATE INTERVAL REPORT
                            ================================== */}

                            {reportType === 'interval' && (

                                <div className="report-fields">

                                    <div className="row g-3">


                                        <div className="col-md-6">

                                            <label className="form-label">
                                                Start Date
                                            </label>

                                            <input
                                                type="date"
                                                className="form-control"
                                                value={startDate}
                                                max={today}
                                                disabled={generating}
                                                onChange={(e) =>
                                                    setStartDate(e.target.value)
                                                }
                                            />

                                        </div>


                                        <div className="col-md-6">

                                            <label className="form-label">
                                                End Date
                                            </label>

                                            <input
                                                type="date"
                                                className="form-control"
                                                value={endDate}
                                                max={today}
                                                min={startDate || undefined}
                                                disabled={generating}
                                                onChange={(e) =>
                                                    setEndDate(e.target.value)
                                                }
                                            />

                                        </div>

                                    </div>

                                </div>

                            )}


                            {/* ==================================
                                ERROR MESSAGE
                            ================================== */}

                            {error && (

                                <div className="alert alert-danger mt-3 mb-0">

                                    <i className="bi bi-exclamation-circle-fill me-2"></i>

                                    {error}

                                </div>

                            )}

                        </div>


                        {/* ==================================
                            MODAL FOOTER
                        ================================== */}

                        <div className="report-modal-footer">


                            <button
                                type="button"
                                className="btn btn-light"
                                onClick={closeModal}
                                disabled={generating}
                            >

                                Cancel

                            </button>


                            <button
                                type="button"
                                className="btn primary-btn"
                                onClick={generateReport}
                                disabled={generating}
                            >

                                {generating ? (

                                    <>

                                        <span className="spinner-border spinner-border-sm me-2"></span>

                                        Generating...

                                    </>

                                ) : (

                                    <>

                                        <i className="bi bi-file-earmark-pdf-fill me-2"></i>

                                        Generate Report

                                    </>

                                )}

                            </button>

                        </div>

                    </div>

                </div>

            )}


            {/* ==================================
                FOOTER
            ================================== */}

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

export default ManagerReports;
