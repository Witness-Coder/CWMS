
import React from 'react';
import { Outlet } from 'react-router-dom';
import ManagerSidebar from '../components/ManagerSidebar';
import '../css/manager.css';

function ManagerLayout() {

    const managerName = localStorage.getItem('managerName') || 'Manager';

    return (

        <div className="manager-page">

            {/* SHARED SIDEBAR */}
            <ManagerSidebar managerName={managerName} />

            {/* MAIN CONTENT */}
            <main className="manager-main">

                {/* SHARED TOPBAR */}
                <header className="manager-topbar">

                    <div className="topbar-heading">

                        <span className="small-label">
                            CARWASH MANAGEMENT SYSTEM
                        </span>

                        <h1>Management Portal</h1>

                        <p>
                            Monitor and manage your car wash business.
                        </p>

                    </div>

                    <div className="topbar-actions">

                        <div className="system-status">
                            <span className="status-dot"></span>
                            System Online
                        </div>

                        <div className="top-user">

                            <div className="top-user-info">
                                <strong>{managerName}</strong>
                                <small>Administrator</small>
                            </div>

                            <div className="top-avatar">
                                <i className="bi bi-person-fill"></i>
                            </div>

                        </div>

                    </div>

                </header>

                {/* PAGE CONTENT CHANGES HERE */}
                <Outlet />

            </main>

        </div>

    );
}

export default ManagerLayout;
