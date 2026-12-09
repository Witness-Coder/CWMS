const API_BASE = "http://localhost:8080/cwms/manager";

document.addEventListener("DOMContentLoaded", function () {
    loadDashboard();
    setupLogout();
    setReportDateLimits();
});


/* =========================================================
   AUTHENTICATION
   ========================================================= */

function getToken() {
    return localStorage.getItem("token");
}


function checkAuthentication() {

    const token = getToken();

    if (!token) {
        window.location.href = "../login.html";
        return false;
    }

    return true;
}


/* =========================================================
   LOAD DASHBOARD
   ========================================================= */

async function loadDashboard() {

    if (!checkAuthentication()) {
        return;
    }

    const token = getToken();

    try {

        const response = await fetch(
            API_BASE + "/dashboard",
            {
                method: "GET",

                headers: {
                    "Accept": "application/json",
                    "Authorization": "Bearer " + token
                }
            }
        );


        /*
         * Token expired or user is not authorized
         */
        if (
            response.status === 401 ||
            response.status === 403
        ) {

            logoutUser();
            return;
        }


        if (!response.ok) {

            throw new Error(
                "Failed to load dashboard"
            );
        }


        const data = await response.json();


        const manager =
            data.manager || {};

        const records =
            data.records || [];

        const receptionists =
            data.receptionists || [];

        const services =
            data.services || [];


        /*
         * Display dashboard data
         */

        displayManager(manager);

        displayStatistics(
            records,
            receptionists
        );

        displayRecentRecords(
            records
        );

        displayServices(
            services
        );

        displayReceptionists(
            receptionists
        );


    } catch (error) {

        console.error(
            "Dashboard error:",
            error
        );

        showDashboardError(
            error.message
        );
    }
}


/* =========================================================
   MANAGER INFORMATION
   ========================================================= */

function displayManager(manager) {

    const managerName =
        document.getElementById(
            "managerName"
        );

    if (!managerName) {
        return;
    }


    const name =
        manager.name ||
        manager.fullName ||
        "Manager";


    managerName.textContent = name;
}


/* =========================================================
   DASHBOARD STATISTICS
   ========================================================= */

function displayStatistics(
    records,
    receptionists
) {

    const totalRecords =
        document.getElementById(
            "totalRecords"
        );

    const totalReceptionists =
        document.getElementById(
            "totalReceptionists"
        );

    const activeCars =
        document.getElementById(
            "activeCars"
        );

    const paidRecords =
        document.getElementById(
            "paidRecords"
        );


    /*
     * Active cars
     * Cars that have not gone out yet
     */

    const active =
        records.filter(
            record => !record.timeOut
        );


    /*
     * Paid records
     */

    const paid =
        records.filter(
            record => record.paid === true
        );


    if (totalRecords) {

        totalRecords.textContent =
            records.length;
    }


    if (totalReceptionists) {

        totalReceptionists.textContent =
            receptionists.length;
    }


    if (activeCars) {

        activeCars.textContent =
            active.length;
    }


    if (paidRecords) {

        paidRecords.textContent =
            paid.length;
    }
}


/* =========================================================
   RECENT CAR RECORDS
   ========================================================= */

function displayRecentRecords(records) {

    const tableBody =
        document.getElementById(
            "recordsTableBody"
        );


    if (!tableBody) {
        return;
    }


    /*
     * No records
     */

    if (!records.length) {

        tableBody.innerHTML = `
            <tr>
                <td
                    colspan="8"
                    class="text-center text-muted py-4">

                    No car records found.

                </td>
            </tr>
        `;

        return;
    }


    /*
     * Sort records by latest timeIn
     */

    const sortedRecords =
        [...records].sort(
            (a, b) => {

                const dateA =
                    a.timeIn
                        ? new Date(a.timeIn)
                        : new Date(0);

                const dateB =
                    b.timeIn
                        ? new Date(b.timeIn)
                        : new Date(0);

                return dateB - dateA;
            }
        );


    /*
     * Only show latest 5 records
     */

    const recentRecords =
        sortedRecords.slice(0, 5);


    tableBody.innerHTML =
        recentRecords
            .map(record => {

                const car =
                    record.car || {};


                const services =
                    record.services || [];


                /*
                 * Service names
                 */

                const serviceNames =
                    services.length

                        ? services
                            .map(
                                service =>
                                    escapeHtml(
                                        service.serviceName ||
                                        "-"
                                    )
                            )
                            .join(", ")

                        : "-";


                /*
                 * Total price
                 */

                const totalPrice =
                    formatMoney(
                        record.totalPrice
                    );


                /*
                 * Time in
                 */

                const timeIn =
                    formatDateTime(
                        record.timeIn
                    );


                /*
                 * Time out
                 */

                const timeOut =
                    record.timeOut

                        ? formatDateTime(
                            record.timeOut
                        )

                        : "Still in service";


                /*
                 * Determine status
                 */

                let status;


                if (
                    record.carOut === true
                ) {

                    status = `
                        <span class="badge bg-secondary">
                            Completed
                        </span>
                    `;

                }

                else if (
                    record.paid === true
                ) {

                    status = `
                        <span class="badge bg-success">
                            Paid
                        </span>
                    `;

                }

                else {

                    status = `
                        <span class="badge bg-warning text-dark">
                            Unpaid
                        </span>
                    `;
                }


                return `
                    <tr>

                        <td>
                            ${escapeHtml(
                                car.plateNo || "-"
                            )}
                        </td>

                        <td>
                            ${escapeHtml(
                                car.model || "-"
                            )}
                        </td>

                        <td>
                            ${escapeHtml(
                                record.ticketNo || "-"
                            )}
                        </td>

                        <td>
                            ${serviceNames}
                        </td>

                        <td>
                            ${timeIn}
                        </td>

                        <td>
                            ${timeOut}
                        </td>

                        <td>
                            ${totalPrice}
                        </td>

                        <td>
                            ${status}
                        </td>

                    </tr>
                `;

            })
            .join("");
}


/* =========================================================
   SERVICES
   ========================================================= */

function displayServices(services) {

    const container =
        document.getElementById(
            "servicesContainer"
        );


    if (!container) {
        return;
    }


    /*
     * No services
     */

    if (!services.length) {

        container.innerHTML = `
            <div
                class="col-12 text-center text-muted py-4">

                No services found.

            </div>
        `;

        return;
    }


    /*
     * Display services
     */

    container.innerHTML =
        services
            .map(service => {

                const serviceName =
                    escapeHtml(
                        service.serviceName ||
                        "Service"
                    );


                const price =
                    formatMoney(
                        service.price
                    );


                return `
                    <div class="col-md-6 col-lg-4">

                        <div
                            class="card h-100 border-0 shadow-sm">

                            <div class="card-body">

                                <div
                                    class="service-name-wrapper">

                                    <div
                                        class="service-table-icon">

                                        <i
                                            class="bi bi-tools">
                                        </i>

                                    </div>

                                    <div>

                                        <h6 class="mb-1">
                                            ${serviceName}
                                        </h6>

                                        <span
                                            class="text-muted">

                                            ${price}

                                        </span>

                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>
                `;

            })
            .join("");
}


/* =========================================================
   RECEPTIONISTS
   ========================================================= */

function displayReceptionists(
    receptionists
) {

    const tableBody =
        document.getElementById(
            "receptionistsTableBody"
        );


    if (!tableBody) {
        return;
    }


    /*
     * No receptionists
     */

    if (!receptionists.length) {

        tableBody.innerHTML = `
            <tr>

                <td
                    colspan="3"
                    class="text-center text-muted py-4">

                    No receptionists found.

                </td>

            </tr>
        `;

        return;
    }


    /*
     * Display receptionists
     */

    tableBody.innerHTML =
        receptionists
            .map(receptionist => {

                return `
                    <tr>

                        <td>
                            ${escapeHtml(
                                receptionist.name || "-"
                            )}
                        </td>

                        <td>
                            ${escapeHtml(
                                receptionist.email || "-"
                            )}
                        </td>

                        <td>
                            ${escapeHtml(
                                receptionist.phone || "-"
                            )}
                        </td>

                    </tr>
                `;

            })
            .join("");
}


/* =========================================================
   LOGOUT
   ========================================================= */

function setupLogout() {

    const logoutButton =
        document.getElementById(
            "logoutButton"
        );


    if (!logoutButton) {
        return;
    }


    logoutButton.addEventListener(
        "click",
        function (event) {

            event.preventDefault();

            logoutUser();
        }
    );
}


function logoutUser() {

    /*
     * Remove JWT
     */

    localStorage.removeItem(
        "token"
    );


    /*
     * Remove session information
     */

    sessionStorage.removeItem(
        "userRole"
    );

    sessionStorage.removeItem(
        "loggedInUser"
    );


    /*
     * Return to login
     */

    window.location.href =
        "../login.html";
}


/* =========================================================
   REPORT TYPE FIELDS
   ========================================================= */

function showReportFields() {

    const reportType =
        document.getElementById(
            "reportType"
        ).value;


    const fields = [

        "dailyFields",

        "weeklyFields",

        "monthlyFields",

        "intervalFields"

    ];


    /*
     * Hide all fields
     */

    fields.forEach(
        fieldId => {

            const field =
                document.getElementById(
                    fieldId
                );


            if (field) {

                field.classList.add(
                    "d-none"
                );
            }
        }
    );


    /*
     * Show selected field
     */

    if (reportType === "daily") {

        document
            .getElementById(
                "dailyFields"
            )
            .classList.remove(
                "d-none"
            );
    }


    if (reportType === "weekly") {

        document
            .getElementById(
                "weeklyFields"
            )
            .classList.remove(
                "d-none"
            );
    }


    if (reportType === "monthly") {

        document
            .getElementById(
                "monthlyFields"
            )
            .classList.remove(
                "d-none"
            );
    }


    if (reportType === "interval") {

        document
            .getElementById(
                "intervalFields"
            )
            .classList.remove(
                "d-none"
            );
    }
}


/* =========================================================
   REPORT DATE LIMITS
   ========================================================= */

function setReportDateLimits() {

    const today =
        new Date()
            .toISOString()
            .split("T")[0];


    /*
     * Daily
     */

    const dailyDate =
        document.getElementById(
            "dailyDate"
        );


    if (dailyDate) {

        dailyDate.max =
            today;
    }


    /*
     * Monthly
     */

    const monthlyDate =
        document.getElementById(
            "monthlyDate"
        );


    if (monthlyDate) {

        monthlyDate.max =
            today.substring(
                0,
                7
            );
    }


    /*
     * Interval
     */

    const startDate =
        document.getElementById(
            "startDate"
        );


    const endDate =
        document.getElementById(
            "endDate"
        );


    if (startDate) {

        startDate.max =
            today;
    }


    if (endDate) {

        endDate.max =
            today;
    }


    /*
     * Weekly
     */

    const weeklyDate =
        document.getElementById(
            "weeklyDate"
        );


    if (weeklyDate) {

        weeklyDate.max =
            getCurrentISOWeek();
    }
}


/* =========================================================
   GENERATE PDF REPORT
   ========================================================= */

async function generateReport() {

    const reportType =
        document.getElementById(
            "reportType"
        ).value;


    /*
     * Validate report type
     */

    if (!reportType) {

        alert(
            "Please select a report type."
        );

        return;
    }


    /*
     * Base URL
     */

    let url =
        API_BASE +
        "/report/pdf?type=" +
        encodeURIComponent(
            reportType
        );


    /* -----------------------------------------------------
       DAILY REPORT
       ----------------------------------------------------- */

    if (
        reportType === "daily"
    ) {

        const date =
            document.getElementById(
                "dailyDate"
            ).value;


        if (!date) {

            alert(
                "Please select a date."
            );

            return;
        }


        url +=
            "&date=" +
            encodeURIComponent(
                date
            );
    }


    /* -----------------------------------------------------
       WEEKLY REPORT
       ----------------------------------------------------- */

    else if (
        reportType === "weekly"
    ) {

        const week =
            document.getElementById(
                "weeklyDate"
            ).value;


        if (!week) {

            alert(
                "Please select a week."
            );

            return;
        }


        url +=
            "&week=" +
            encodeURIComponent(
                week
            );
    }


    /* -----------------------------------------------------
       MONTHLY REPORT
       ----------------------------------------------------- */

    else if (
        reportType === "monthly"
    ) {

        const month =
            document.getElementById(
                "monthlyDate"
            ).value;


        if (!month) {

            alert(
                "Please select a month."
            );

            return;
        }


        url +=
            "&month=" +
            encodeURIComponent(
                month
            );
    }


    /* -----------------------------------------------------
       INTERVAL REPORT
       ----------------------------------------------------- */

    else if (
        reportType === "interval"
    ) {

        const startDate =
            document.getElementById(
                "startDate"
            ).value;


        const endDate =
            document.getElementById(
                "endDate"
            ).value;


        if (
            !startDate ||
            !endDate
        ) {

            alert(
                "Please select both start date and end date."
            );

            return;
        }


        if (
            startDate > endDate
        ) {

            alert(
                "Start date cannot be after end date."
            );

            return;
        }


        url +=
            "&startDate=" +
            encodeURIComponent(
                startDate
            );


        url +=
            "&endDate=" +
            encodeURIComponent(
                endDate
            );
    }


    /*
     * Generate button
     */

    const button =
        document.getElementById(
            "generateReportButton"
        );


    const originalText =
        button.innerHTML;


    /*
     * JWT
     */

    const token =
        getToken();


    if (!token) {

        logoutUser();

        return;
    }


    try {

        button.disabled = true;


        button.innerHTML = `
            <span
                class="spinner-border spinner-border-sm me-2">
            </span>

            Generating...
        `;


        const response =
            await fetch(
                url,
                {
                    method: "GET",

                    headers: {

                        "Accept":
                            "application/pdf",

                        "Authorization":
                            "Bearer " +
                            token
                    }
                }
            );


        /*
         * Unauthorized
         */

        if (
            response.status === 401 ||
            response.status === 403
        ) {

            logoutUser();

            return;
        }


        if (!response.ok) {

            throw new Error(
                "Failed to generate report."
            );
        }


        /*
         * Convert response to PDF blob
         */

        const blob =
            await response.blob();


        /*
         * Create temporary URL
         */

        const blobUrl =
            window.URL.createObjectURL(
                blob
            );


        /*
         * Open PDF
         */

        window.open(
            blobUrl,
            "_blank"
        );


        /*
         * Close modal
         */

        const modalElement =
            document.getElementById(
                "reportModal"
            );


        const modal =
            bootstrap.Modal.getInstance(
                modalElement
            );


        if (modal) {

            modal.hide();
        }


    } catch (error) {

        console.error(
            "Report error:",
            error
        );


        alert(
            "Failed to generate report."
        );


    } finally {

        button.disabled =
            false;

        button.innerHTML =
            originalText;
    }
}


/* =========================================================
   FORMAT MONEY
   ========================================================= */

function formatMoney(value) {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {

        return "TSh 0.00";
    }


    const number =
        Number(value);


    if (
        Number.isNaN(number)
    ) {

        return "TSh 0.00";
    }


    return "TSh " +
        number.toLocaleString(
            "en-TZ",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        );
}


/* =========================================================
   FORMAT DATE AND TIME
   ========================================================= */

function formatDateTime(value) {

    if (!value) {

        return "-";
    }


    const date =
        new Date(value);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return escapeHtml(
            String(value)
        );
    }


    return date.toLocaleString(
        "en-GB",
        {
            day: "2-digit",

            month: "2-digit",

            year: "numeric",

            hour: "2-digit",

            minute: "2-digit"
        }
    );
}


/* =========================================================
   ESCAPE HTML
   ========================================================= */

function escapeHtml(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";
    }


    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );
}


/* =========================================================
   GET CURRENT ISO WEEK
   ========================================================= */

function getCurrentISOWeek() {

    const date =
        new Date();


    const target =
        new Date(
            Date.UTC(
                date.getFullYear(),
                date.getMonth(),
                date.getDate()
            )
        );


    const dayNumber =
        target.getUTCDay() || 7;


    target.setUTCDate(
        target.getUTCDate()
        + 4
        - dayNumber
    );


    const yearStart =
        new Date(
            Date.UTC(
                target.getUTCFullYear(),
                0,
                1
            )
        );


    const weekNumber =
        Math.ceil(
            (
                (
                    (
                        target -
                        yearStart
                    ) / 86400000
                ) + 1
            ) / 7
        );


    return (
        target.getUTCFullYear()
        + "-W"
        + String(
            weekNumber
        ).padStart(
            2,
            "0"
        )
    );
}


/* =========================================================
   DASHBOARD ERROR
   ========================================================= */

function showDashboardError(
    message
) {

    const recordsBody =
        document.getElementById(
            "recordsTableBody"
        );


    const servicesContainer =
        document.getElementById(
            "servicesContainer"
        );


    const receptionistsBody =
        document.getElementById(
            "receptionistsTableBody"
        );


    /*
     * Records error
     */

    if (recordsBody) {

        recordsBody.innerHTML = `
            <tr>

                <td
                    colspan="8"
                    class="text-center text-danger py-4">

                    <i
                        class="bi bi-exclamation-triangle me-2">
                    </i>

                    Failed to load records.

                </td>

            </tr>
        `;
    }


    /*
     * Services error
     */

    if (servicesContainer) {

        servicesContainer.innerHTML = `
            <div
                class="col-12 text-center text-danger py-4">

                <i
                    class="bi bi-exclamation-triangle me-2">
                </i>

                Failed to load services.

            </div>
        `;
    }


    /*
     * Receptionists error
     */

    if (receptionistsBody) {

        receptionistsBody.innerHTML = `
            <tr>

                <td
                    colspan="3"
                    class="text-center text-danger py-4">

                    <i
                        class="bi bi-exclamation-triangle me-2">
                    </i>

                    Failed to load receptionists.

                </td>

            </tr>
        `;
    }


    console.error(
        "Dashboard error:",
        message
    );
}