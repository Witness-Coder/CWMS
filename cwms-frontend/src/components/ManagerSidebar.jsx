
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

function ManagerSidebar({ managerName = 'Manager' }) {

    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('email');
        localStorage.removeItem('role');

        navigate('/login');
    };

    return (
        <aside className="manager-sidebar">

            <div className="sidebar-logo">
                <div className="logo-icon">
                    <i className="bi bi-droplet-fill"></i>
                </div>

                <strong>
                    Car<span>Wash</span>
                </strong>
            </div>

            <div className="sidebar-user">
                <div className="manager-avatar">
                    <i className="bi bi-person-badge-fill"></i>
                </div>

                <div>
                    <strong>{managerName}</strong>
                    <small>Manager Account</small>
                </div>
            </div>

            <nav className="sidebar-nav">

                <span className="sidebar-section-label">
                    MAIN MENU
                </span>

                <NavLink to="/manager/dashboard">
                    <i className="bi bi-grid-1x2-fill"></i>
                    Dashboard
                </NavLink>

                <NavLink to="/manager/cars">
                    <i className="bi bi-car-front-fill"></i>
                    Car Records
                </NavLink>

                <NavLink to="/manager/services">
                    <i className="bi bi-droplet-fill"></i>
                    Services
                </NavLink>

                <NavLink to="/manager/receptionists">
                    <i className="bi bi-people-fill"></i>
                    Receptionists
                </NavLink>

                <span className="sidebar-section-label">
                    MANAGEMENT
                </span>

                <NavLink to="/manager/reports">
                    <i className="bi bi-file-earmark-bar-graph-fill"></i>
                    Reports
                </NavLink>

                <NavLink to="/manager/settings">
                    <i className="bi bi-gear-fill"></i>
                    Settings
                </NavLink>

            </nav>

            <div className="sidebar-bottom">

                <div
                     className="sidebar-help"
                        onClick={() => navigate("/manager/system-support")}
                        role="button"
                        style={{ cursor: "pointer" }}>
                        <i className="bi bi-headset"></i>

                        <div>
                            <strong>Need Help?</strong>
                            <small>Contact system support</small>
                        </div>

                     <i className="bi bi-chevron-right ms-auto"></i>
                </div>

                <button
                    type="button"
                    className="logout-link"
                    onClick={handleLogout}
                >
                    <i className="bi bi-box-arrow-left"></i>
                    Logout
                </button>

            </div>

        </aside>
    );
}

export default ManagerSidebar;
