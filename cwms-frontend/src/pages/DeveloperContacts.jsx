
import React from "react";
import { useNavigate } from "react-router-dom";
import "../css/developerContacts.css";

function DeveloperContacts() {

    const navigate = useNavigate();

    const whatsappNumber = "255756309216";
    const callNumber = "+255670309216";
    const developerEmail = "norbertwitness570@gmail.com";

    return (
        <div className="developer-contacts-page">

            {/* BACK BUTTON */}
            <button
                className="developer-back-button"
                onClick={() => navigate(-1)}
            >
                <i className="bi bi-arrow-left"></i>
                Back
            </button>

            {/* PAGE HEADER */}
            <div className="developer-page-header">

                <div className="developer-header-icon">
                    <i className="bi bi-headset"></i>
                </div>

                <span className="developer-eyebrow">
                    TECHNICAL SUPPORT
                </span>

                <h2>We're Here to Help!</h2>

                <p>
                    Having trouble using the CarWash Management System?
                    Contact the system developer for assistance,
                    technical support or reporting system issues.
                </p>

            </div>

            {/* CONTACT CARD */}
            <div className="developer-main-card">

                <div className="developer-profile-section">

                    <div className="developer-avatar">
                        <i className="bi bi-person-fill"></i>
                    </div>

                    <div>
                        <span className="developer-available">
                            <span></span>
                            SYSTEM SUPPORT
                        </span>

                        <h3>System Developer</h3>

                        <p>
                            Software Developer | Technical Support
                        </p>
                    </div>

                </div>

                <div className="developer-divider"></div>

                <div className="developer-contact-heading">
                    <h4>Contact Information</h4>

                    <p>
                        Choose your preferred way to get in touch.
                    </p>
                </div>

                {/* WHATSAPP */}
                <a
                    href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                        "Hello, I need technical support for the CarWash Management System."
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="developer-contact-item whatsapp-contact"
                >
                    <div className="developer-contact-icon">
                        <i className="bi bi-whatsapp"></i>
                    </div>

                    <div className="developer-contact-details">
                        <strong>WhatsApp</strong>
                        <span>+255 756 309 216</span>
                        <small>Send a direct message</small>
                    </div>

                    <i className="bi bi-arrow-up-right developer-contact-arrow"></i>
                </a>

                {/* PHONE CALL */}
                <a
                    href={`tel:${callNumber}`}
                    className="developer-contact-item phone-contact"
                >
                    <div className="developer-contact-icon">
                        <i className="bi bi-telephone-fill"></i>
                    </div>

                    <div className="developer-contact-details">
                        <strong>Phone Call</strong>
                        <span>0670 309 216</span>
                        <small>Call for immediate assistance</small>
                    </div>

                    <i className="bi bi-arrow-up-right developer-contact-arrow"></i>
                </a>

                {/* EMAIL */}
                <a
                    href={`mailto:${developerEmail}?subject=${encodeURIComponent(
                        "CWMS Technical Support"
                    )}&body=${encodeURIComponent(
                        "Hello System Developer,\n\nI need assistance with the CarWash Management System.\n\nProblem description:\n"
                    )}`}
                    className="developer-contact-item email-contact"
                >
                    <div className="developer-contact-icon">
                        <i className="bi bi-envelope-fill"></i>
                    </div>

                    <div className="developer-contact-details">
                        <strong>Email Support</strong>
                        <span>{developerEmail}</span>
                        <small>Send a detailed support request</small>
                    </div>

                    <i className="bi bi-arrow-up-right developer-contact-arrow"></i>
                </a>

                {/* SUPPORT NOTICE */}
                <div className="developer-support-notice">
                    <div className="support-notice-icon">
                        <i className="bi bi-info-circle-fill"></i>
                    </div>

                    <div>
                        <strong>Need technical assistance?</strong>

                        <p>
                            When reporting an issue, please describe
                            what happened and include any error message
                            displayed by the system.
                        </p>
                    </div>
                </div>

            </div>

            {/* FOOTER */}
            <div className="developer-page-footer">
                <p>
                    <i className="bi bi-shield-check"></i>
                    CarWash Management System
                </p>

                <span>
                    © {new Date().getFullYear()} All Rights Reserved.
                </span>
            </div>

        </div>
    );
}

export default DeveloperContacts;
