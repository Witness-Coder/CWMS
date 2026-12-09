import React, { useEffect, useState } from "react";
import {
    NavLink,
    Outlet,
    useNavigate
} from "react-router-dom";

import "../css/receptionLayout.css";

const API_URL = "http://localhost:8080";

function ReceptionLayout() {

    const navigate = useNavigate();

    const [receptionistName, setReceptionistName] = useState(
        localStorage.getItem("name") || "Receptionist"
    );

    useEffect(() => {

        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        const fetchReceptionist = async () => {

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

                if (response.status === 401 || response.status === 403) {
                    localStorage.clear();
                    navigate("/login");
                    return;
                }

                if (!response.ok) {
                    throw new Error("Failed to load receptionist details");
                }

                const data = await response.json();

                const name =
                    data.receptionist?.name ||
                    data.receptionist?.fullName ||
                    "Receptionist";

                setReceptionistName(name);
                localStorage.setItem("name", name);

            } catch (error) {

                console.error("Receptionist loading error:", error);

            }
        };

        fetchReceptionist();

    }, [navigate]);

    const handleLogout = () => {

        const confirmLogout = window.confirm(
            "Are you sure you want to logout?"
        );

        if (!confirmLogout) return;

        localStorage.removeItem("token");
        localStorage.removeItem("email");
        localStorage.removeItem("role");
        localStorage.removeItem("name");

        navigate("/login");

    };

    return (

        <div className="reception-layout">

            {/* SIDEBAR */}
            <aside className="reception-sidebar">

                <div className="reception-brand">
                    <div className="reception-brand-icon">
                        <i className="bi bi-car-front-fill"></i>
                    </div>

                    <div>
                        <h4>CarWash</h4>
                        <span>Management System</span>
                    </div>
                </div>

                {/* PROFILE */}
                <div className="reception-profile">

                    <div className="reception-profile-avatar">
                        <i className="bi bi-person-fill"></i>
                    </div>

                    <div className="reception-profile-info">
                        <strong>{receptionistName}</strong>
                        <span>Receptionist</span>
                    </div>

                    <span className="reception-online-dot"></span>

                </div>

                {/* NAVIGATION */}
                <div className="reception-nav-section">
                    <span className="reception-nav-title">
                        MAIN MENU
                    </span>

                    <nav className="reception-nav">

                        <NavLink
                            to="/reception/dashboard"
                            end
                            className={({ isActive }) =>
                                isActive ? "active" : ""
                            }
                        >
                            <i className="bi bi-grid-1x2-fill"></i>
                            <span>Dashboard</span>
                        </NavLink>

                        <NavLink
                            to="/reception/cars"
                            className={({ isActive }) =>
                                isActive ? "active" : ""
                            }
                        >
                            <i className="bi bi-car-front-fill"></i>
                            <span>Car Records</span>
                        </NavLink>

                        <NavLink
                            to="/reception/settings"
                            className={({ isActive }) =>
                                isActive ? "active" : ""
                            }
                        >
                            <i className="bi bi-gear-fill"></i>
                            <span>Settings</span>
                        </NavLink>

                    </nav>
                </div>

                {/* LOGOUT */}
                <div className="reception-sidebar-bottom">

                    <button
                        type="button"
                        className="reception-logout-btn"
                        onClick={handleLogout}
                    >
                        <i className="bi bi-box-arrow-right"></i>
                        <span>Logout</span>
                    </button>

                    <div className="reception-sidebar-footer">
                        <span>CarWash Management System</span>
                        <small>Receptionist Portal</small>
                    </div>

                </div>

            </aside>

            {/* MAIN AREA */}
            <div className="reception-main">

                <header className="reception-header">

                    <div className="reception-header-left">
                        <h5>Receptionist Portal</h5>
                        <span>Manage your daily car wash activities</span>
                    </div>

                    <div className="reception-header-right">

                        <div className="reception-header-user-icon">
                            <i className="bi bi-person-fill"></i>
                        </div>

                        <div className="reception-header-user-info">
                            <strong>{receptionistName}</strong>
                            <span>Receptionist</span>
                        </div>

                    </div>

                </header>

                {/* PAGE CONTENT */}
                <main className="reception-outlet">
                    <Outlet />
                </main>

            </div>

        </div>

    );

}

export default ReceptionLayout;
