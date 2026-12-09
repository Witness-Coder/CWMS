import { useScrollReveal, getCurrentYear } from './js/home';
import { Link } from 'react-router-dom';
import './css/home.css';

function Home() {

     useScrollReveal();

    const currentYear = getCurrentYear();

    return (
        <div className="home-page">

            {/* NAVBAR */}
            <nav className="navbar navbar-expand-lg navbar-dark fixed-top">
                <div className="container">

                    <a className="navbar-brand" href="#home">
                        <span className="logo-icon">
                            <i className="bi bi-droplet-fill"></i>
                        </span>

                        <span className="logo-text">
                            CW<span>MS</span>
                        </span>
                    </a>

                    <button
                        className="navbar-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#navbarMenu"
                        aria-controls="navbarMenu"
                        aria-expanded="false"
                        aria-label="Toggle navigation"
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className="collapse navbar-collapse" id="navbarMenu">

                        <ul className="navbar-nav ms-auto align-items-lg-center">

                            <li className="nav-item">
                                <a className="nav-link active" href="#home">Home</a>
                            </li>

                            <li className="nav-item">
                                <a className="nav-link" href="#about">About</a>
                            </li>

                            <li className="nav-item">
                                <a className="nav-link" href="#features">Features</a>
                            </li>

                            <li className="nav-item">
                                <a className="nav-link" href="#services">Services</a>
                            </li>

                            <li className="nav-item">
                                <a className="nav-link" href="#contact">Contact</a>
                            </li>

                            

                           <Link className="btn btn-primary login-btn" to="/login">
                                Login <i className="bi bi-arrow-right ms-1"></i>
                            </Link>
                           

                        </ul>
                    </div>
                </div>
            </nav>


            {/* HERO SECTION */}
            <section className="hero-section" id="home">

                <div className="hero-overlay"></div>

                <div className="container hero-container">

                    <div className="row align-items-center">

                        <div className="col-lg-6">

                            <div className="hero-content">

                                <div className="system-badge">
                                    <span className="pulse-dot"></span>
                                    SMART CAR WASH MANAGEMENT
                                </div>

                                <h1>
                                    Your Car Deserves
                                    <span> The Best Care.</span>
                                </h1>

                                <p>
                                    Experience a smarter way to manage professional
                                    car washing services. Quality cleaning, efficient
                                    operations and reliable service — all in one system.
                                </p>

                                <div className="hero-buttons">

                                    <a href="#services" className="btn btn-primary">
                                        Explore Services
                                        <i className="bi bi-arrow-up-right ms-2"></i>
                                    </a>

                                    <a href="#about" className="btn btn-outline-light">
                                        Discover More
                                    </a>

                                </div>

                                <div className="hero-stats">

                                    <div className="hero-stat">
                                        <div className="stat-icon">
                                            <i className="bi bi-car-front-fill"></i>
                                        </div>
                                        <div>
                                            <strong>Quality Care</strong>
                                            <small>For every vehicle</small>
                                        </div>
                                    </div>

                                    <div className="hero-stat">
                                        <div className="stat-icon">
                                            <i className="bi bi-clock-history"></i>
                                        </div>
                                        <div>
                                            <strong>Fast Service</strong>
                                            <small>Save your time</small>
                                        </div>
                                    </div>

                                    <div className="hero-stat">
                                        <div className="stat-icon">
                                            <i className="bi bi-shield-check"></i>
                                        </div>
                                        <div>
                                            <strong>Reliable</strong>
                                            <small>Trusted management</small>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </div>


                        {/* HERO IMAGE */}
                        <div className="col-lg-6">

                            <div className="hero-visual">

                                <div className="dashboard-image-wrapper">

                                    <img
                                        src="https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1200&q=90"
                                        alt="Professional car washing"
                                        className="dashboard-image"
                                    />

                                    <div className="notification-card">
                                        <div className="notification-icon">
                                            <i className="bi bi-check-lg"></i>
                                        </div>

                                        <div>
                                            <strong>Service Excellence</strong>
                                            <small>Your vehicle, our priority</small>
                                        </div>
                                    </div>


                                    <div className="dashboard-card">

                                        <div className="dashboard-card-header">
                                            <div>
                                                <small>SYSTEM OVERVIEW</small>
                                                <h5>Car Wash Operations</h5>
                                            </div>

                                            <div className="dashboard-check">
                                                <i className="bi bi-check-lg"></i>
                                            </div>
                                        </div>

                                        <div className="mini-stat-row">

                                            <div className="mini-stat">
                                                <span>Management</span>
                                                <strong><i className="bi bi-speedometer2"></i></strong>
                                            </div>

                                            <div className="mini-stat">
                                                <span>Tracking</span>
                                                <strong><i className="bi bi-activity"></i></strong>
                                            </div>

                                            <div className="mini-stat">
                                                <span>Reports</span>
                                                <strong><i className="bi bi-bar-chart"></i></strong>
                                            </div>

                                        </div>

                                        <div className="progress-area">
                                            <div className="d-flex justify-content-between">
                                                <small>Efficient operations</small>
                                                <small>Smart system</small>
                                            </div>

                                            <div className="progress">
                                                <div className="progress-bar w-100"></div>
                                            </div>
                                        </div>

                                    </div>

                                </div>
                            </div>
                        </div>

                    </div>
                </div>

                <a href="#about" className="scroll-down">
                    <i className="bi bi-arrow-down"></i>
                </a>

            </section>


            {/* ABOUT SECTION */}
            <section className="about-section section-padding" id="about">

                <div className="container">

                    <div className="row align-items-center g-5">

                        <div className="col-lg-6 reveal-card">

                            <div className="about-image-wrapper">

                                <img
                                    src="https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=1100&q=85"
                                    alt="Clean and polished car"
                                    className="about-image"
                                />

                                <div className="about-experience">
                                    <i className="bi bi-stars"></i>
                                    <strong>Smart</strong>
                                    <small>Car Wash Management</small>
                                </div>

                            </div>
                        </div>

                        <div className="col-lg-6 reveal-card">

                            <div className="section-heading text-start">

                                <span>ABOUT OUR SYSTEM</span>

                                <h2>
                                    Making Car Wash Management
                                    <span className="text-primary"> Smarter.</span>
                                </h2>

                                <p>
                                    CWMS is designed to simplify daily car wash
                                    operations through a centralized digital
                                    management platform.
                                </p>

                                <p>
                                    From vehicle registration and service tracking
                                    to payment records and management reports,
                                    the system helps make operations more organized
                                    and efficient.
                                </p>

                            </div>

                            <div className="about-points">

                                <div>
                                    <i className="bi bi-check-circle-fill"></i>
                                    Easy vehicle and service management
                                </div>

                                <div>
                                    <i className="bi bi-check-circle-fill"></i>
                                    Efficient payment and record tracking
                                </div>

                                <div>
                                    <i className="bi bi-check-circle-fill"></i>
                                    Organized management reports
                                </div>

                            </div>

                            <a href="#features" className="btn btn-primary about-btn">
                                Explore System Features
                                <i className="bi bi-arrow-right ms-2"></i>
                            </a>

                        </div>

                    </div>
                </div>
            </section>


            {/* FEATURES SECTION */}
            <section className="features-section section-padding" id="features">

                <div className="container">

                    <div className="section-heading text-center reveal-card">
                        <span>WHY CHOOSE CWMS</span>
                        <h2>Everything You Need in One System</h2>
                        <p>
                            Powerful tools designed to make car wash operations
                            easier, faster and more organized.
                        </p>
                    </div>


                    <div className="row g-4 mt-4">

                        <div className="col-md-6 col-lg-4 reveal-card">
                            <div className="feature-card">
                                <div className="feature-icon blue">
                                    <i className="bi bi-car-front-fill"></i>
                                </div>
                                <h4>Vehicle Management</h4>
                                <p>
                                    Register vehicles, generate tickets and keep
                                    track of every vehicle entering the car wash.
                                </p>
                            </div>
                        </div>

                        <div className="col-md-6 col-lg-4 reveal-card">
                            <div className="feature-card">
                                <div className="feature-icon green">
                                    <i className="bi bi-list-check"></i>
                                </div>
                                <h4>Service Management</h4>
                                <p>
                                    Manage available washing services, service
                                    prices and customer selections.
                                </p>
                            </div>
                        </div>

                        <div className="col-md-6 col-lg-4 reveal-card">
                            <div className="feature-card">
                                <div className="feature-icon orange">
                                    <i className="bi bi-cash-stack"></i>
                                </div>
                                <h4>Payment Tracking</h4>
                                <p>
                                    Record payments and easily identify paid
                                    and unpaid vehicle services.
                                </p>
                            </div>
                        </div>

                        <div className="col-md-6 col-lg-4 reveal-card">
                            <div className="feature-card">
                                <div className="feature-icon purple">
                                    <i className="bi bi-people-fill"></i>
                                </div>
                                <h4>User Management</h4>
                                <p>
                                    Manage receptionist accounts and control
                                    access to system features.
                                </p>
                            </div>
                        </div>

                        <div className="col-md-6 col-lg-4 reveal-card">
                            <div className="feature-card">
                                <div className="feature-icon red">
                                    <i className="bi bi-file-earmark-bar-graph"></i>
                                </div>
                                <h4>Reports & Analytics</h4>
                                <p>
                                    Generate daily, weekly, monthly and custom
                                    reports for better decision-making.
                                </p>
                            </div>
                        </div>

                        <div className="col-md-6 col-lg-4 reveal-card">
                            <div className="feature-card">
                                <div className="feature-icon cyan">
                                    <i className="bi bi-clock-history"></i>
                                </div>
                                <h4>Service Tracking</h4>
                                <p>
                                    Track vehicle entry and exit times while
                                    monitoring the progress of services.
                                </p>
                            </div>
                        </div>

                    </div>
                </div>
            </section>


            {/* SERVICES SECTION */}
            <section className="services-section section-padding" id="services">

                <div className="container">

                    <div className="section-heading text-center reveal-card">
                        <span>OUR SERVICES</span>
                        <h2>Give Your Vehicle the Care It Deserves</h2>
                        <p>
                            Professional cleaning solutions to keep your
                            vehicle looking fresh and beautiful.
                        </p>
                    </div>


                    <div className="row g-4 mt-4">

                        <div className="col-md-6 col-lg-4 reveal-card">
                            <div className="service-card">

                                <div className="service-image">
                                    <img
                                        src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=85"
                                        alt="Exterior car cleaning"
                                        loading="lazy"
                                    />
                                </div>

                                <div className="service-body">
                                    <div className="service-icon">
                                        <i className="bi bi-droplet-fill"></i>
                                    </div>

                                    <h4>Exterior Wash</h4>

                                    <p>
                                        Professional exterior cleaning to remove
                                        dirt and restore your vehicle's shine.
                                    </p>

                                    
                                </div>
                            </div>
                        </div>


                        <div className="col-md-6 col-lg-4 reveal-card">
                            <div className="service-card">

                                <div className="service-image">
                                    <img
                                        src="https://images.unsplash.com/photo-1600320254374-ce2d293c324e?auto=format&fit=crop&w=900&q=85"
                                        alt="Car interior cleaning"
                                        loading="lazy"
                                    />
                                </div>

                                <div className="service-body">
                                    <div className="service-icon">
                                        <i className="bi bi-stars"></i>
                                    </div>

                                    <h4>Interior Cleaning</h4>

                                    <p>
                                        Keep your car interior fresh, clean and
                                        comfortable with detailed cleaning.
                                    </p>

                                   
                                </div>
                            </div>
                        </div>


                        <div className="col-md-6 col-lg-4 reveal-card">
                            <div className="service-card">

                                <div className="service-image">
                                    <img
                                        src="https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=900&q=85"
                                        alt="Full car wash service"
                                        loading="lazy"
                                    />
                                </div>

                                <div className="service-body">
                                    <div className="service-icon">
                                        <i className="bi bi-car-front-fill"></i>
                                    </div>

                                    <h4>Full Car Wash</h4>

                                    <p>
                                        Complete vehicle cleaning for both
                                        interior and exterior surfaces.
                                    </p>

                                    
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>


            {/* USER ROLES */}
            <section className="roles-section section-padding">

                <div className="container">

                    <div className="section-heading text-center reveal-card">
                        <span>BUILT FOR YOUR TEAM</span>
                        <h2>Simple Access for Every Role</h2>
                        <p>
                            Dedicated system access designed around daily
                            car wash responsibilities.
                        </p>
                    </div>


                    <div className="row g-4 mt-4">

                        <div className="col-lg-6 reveal-card">

                            <div className="role-card receptionist">

                                <div className="role-icon">
                                    <i className="bi bi-person-workspace"></i>
                                </div>

                                <div className="role-content">
                                    <span className="role-label">FRONT DESK</span>

                                    <h3>Receptionist</h3>

                                    <p>
                                        Handle daily vehicle registration and
                                        service operations with ease.
                                    </p>

                                    <ul>
                                        <li><i className="bi bi-check-circle-fill"></i> Register incoming vehicles</li>
                                        <li><i className="bi bi-check-circle-fill"></i> Select requested services</li>
                                        <li><i className="bi bi-check-circle-fill"></i> Record customer payments</li>
                                        <li><i className="bi bi-check-circle-fill"></i> Manage vehicle checkout</li>
                                    </ul>
                                </div>

                            </div>
                        </div>


                        <div className="col-lg-6 reveal-card">

                            <div className="role-card manager">

                                <div className="role-icon">
                                    <i className="bi bi-person-gear"></i>
                                </div>

                                <div className="role-content">
                                    <span className="role-label">SYSTEM ADMINISTRATION</span>

                                    <h3>Manager</h3>

                                    <p>
                                        Monitor operations and manage the
                                        entire car wash business from one place.
                                    </p>

                                    <ul>
                                        <li><i className="bi bi-check-circle-fill"></i> View vehicle records</li>
                                        <li><i className="bi bi-check-circle-fill"></i> Manage receptionists</li>
                                        <li><i className="bi bi-check-circle-fill"></i> Manage services and prices</li>
                                        <li><i className="bi bi-check-circle-fill"></i> Generate business reports</li>
                                    </ul>
                                </div>

                            </div>
                        </div>

                    </div>
                </div>
            </section>


            {/* HOW IT WORKS */}
            <section className="process-section section-padding">

                <div className="container">

                    <div className="section-heading text-center reveal-card">
                        <span>HOW IT WORKS</span>
                        <h2>A Simple and Organized Process</h2>
                        <p>
                            Manage the vehicle service journey through
                            a few simple steps.
                        </p>
                    </div>


                    <div className="row g-4 mt-4">

                        <div className="col-md-6 col-lg-3 reveal-card">
                            <div className="process-card">
                                <span>01</span>
                                <i className="bi bi-car-front"></i>
                                <h4>Vehicle Registration</h4>
                                <p>
                                    Register the vehicle and generate
                                    its service ticket.
                                </p>
                            </div>
                        </div>

                        <div className="col-md-6 col-lg-3 reveal-card">
                            <div className="process-card">
                                <span>02</span>
                                <i className="bi bi-card-checklist"></i>
                                <h4>Service Selection</h4>
                                <p>
                                    Select the required services and
                                    calculate the total price.
                                </p>
                            </div>
                        </div>

                        <div className="col-md-6 col-lg-3 reveal-card">
                            <div className="process-card">
                                <span>03</span>
                                <i className="bi bi-water"></i>
                                <h4>Vehicle Cleaning</h4>
                                <p>
                                    Perform the selected services
                                    while tracking vehicle status.
                                </p>
                            </div>
                        </div>

                        <div className="col-md-6 col-lg-3 reveal-card">
                            <div className="process-card">
                                <span>04</span>
                                <i className="bi bi-check2-circle"></i>
                                <h4>Vehicle Checkout</h4>
                                <p>
                                    Complete the service and record
                                    the vehicle exit time.
                                </p>
                            </div>
                        </div>

                    </div>
                </div>
            </section>


            {/* CALL TO ACTION */}
            <section className="cta-section" id="contact">

                <div className="container text-center reveal-card">

                    <div className="cta-icon">
                        <i className="bi bi-droplet-fill"></i>
                    </div>

                    <h2>Ready to Experience Smarter Management?</h2>

                    <p>
                        Access the Car Wash Management System and discover
                        a more organized way of managing daily operations.
                    </p>

                    <Link to="/login" className="btn btn-light cta-btn">
                        Access System
                        <i className="bi bi-arrow-right ms-2"></i>
                    </Link>

                </div>
            </section>


            {/* FOOTER */}
            <footer className="footer">

                <div className="container">

                    <div className="row g-4">

                        <div className="col-lg-5">

                            <a href="#home" className="footer-brand">
                                <i className="bi bi-droplet-fill"></i>
                                CW<span>MS</span>
                            </a>

                            <p>
                                A smarter way to manage car wash operations.
                                Bringing vehicle tracking, service management
                                and business reporting together.
                            </p>

                            <div className="footer-socials">
                                <a href="#home" aria-label="Facebook"><i className="bi bi-facebook"></i></a>
                                <a href="#home" aria-label="Instagram"><i className="bi bi-instagram"></i></a>
                                <a href="#home" aria-label="Twitter"><i className="bi bi-twitter-x"></i></a>
                            </div>

                        </div>


                        <div className="col-6 col-lg-2">
                            <h5>Quick Links</h5>
                            <a href="#home">Home</a>
                            <a href="#about">About Us</a>
                            <a href="#features">Features</a>
                            <a href="#services">Services</a>
                            <Link  to="/login">
                                Login 
                            </Link>
                        </div>

                    </div>


                    <hr />

                    <div className="footer-bottom">
                        <span>
                            © {currentYear} Car Wash Management System.
                            All rights reserved.
                        </span>

                        <span>Designed for smarter car wash operations.</span>
                    </div>

                </div>
            </footer>

        </div>
    );
}

export default Home;