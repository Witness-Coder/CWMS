import React from 'react';
import { Link } from 'react-router-dom';
import './css/login.css';
import { useLogin } from './js/login';

function Login() {
 

  const {
        showPassword,
        setShowPassword,
        loginData,
        error,
        isLoading,
        handleChange,
        handleSubmit
    } = useLogin();


  return (
    <main className="login-section">
      <div className="login-shell">
        <section
          className="login-intro"
          aria-label="CarWash Management System"
        >
          <Link to="/" className="login-logo">
            <span className="logo-icon">
              <i className="bi bi-droplet-fill" />
            </span>

            <span className="logo-text">
              Car<span>Wash</span>
            </span>
          </Link>

          <span className="login-badge">
            <i className="bi bi-shield-check" />
            Secure Management System
          </span>

          <div className="intro-copy">
            <p className="intro-eyebrow">CAR WASH MANAGEMENT SYSTEM</p>

            <h1>
              Welcome back to <span>CarWash.</span>
            </h1>

            <p className="intro-description">
              Sign in to manage vehicle registration, services, payments and
              car-out operations from one central place.
            </p>
          </div>

          <div className="login-user-types">
            <div className="login-user">
              <span className="login-user-icon">
                <i className="bi bi-person-workspace" />
              </span>

              <span>
                <strong>Receptionist</strong>
                <small>Manage daily car wash operations</small>
              </span>
            </div>

            <div className="login-user">
              <span className="login-user-icon manager-icon">
                <i className="bi bi-person-badge-fill" />
              </span>

              <span>
                <strong>Manager</strong>
                <small>Monitor and manage the system</small>
              </span>
            </div>
          </div>

          <div className="login-watermark" aria-hidden="true">
            <i className="bi bi-droplet-fill" />
          </div>
        </section>

        <section className="login-panel">
          <Link to="/" className="login-logo mobile-logo">
            <span className="logo-icon">
              <i className="bi bi-droplet-fill" />
            </span>

            <span className="logo-text">
              Car<span>Wash</span>
            </span>
          </Link>

          <div className="login-card">
            <div className="login-header">
              <span className="login-icon">
                <i className="bi bi-person-fill" />
              </span>

              <p className="form-eyebrow">YOUR WORKSPACE AWAITS</p>
              <h2>Sign in</h2>
              <p>Enter your credentials to continue</p>
            </div>

            <form id="loginForm" onSubmit={handleSubmit}>
              <div className="login-field">
                <label htmlFor="username">Email</label>

                <div className="input-group login-input">
                  <span className="input-group-text">
                    <i className="bi bi-envelope" />
                  </span>

                  <input
                    type="email"
                    id="username"
                    name="email"
                    className="form-control"
                    placeholder="name@example.com"
                    autoComplete="username"
                    value={loginData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="password">Password</label>

                <div className="input-group login-input">
                  <span className="input-group-text">
                    <i className="bi bi-lock" />
                  </span>

                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    className="form-control"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    value={loginData.password}
                    onChange={handleChange}
                    required
                  />

                  <button
                    type="button"
                    className="btn password-toggle"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    <i
                      className={
                        showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'
                      }
                    />
                  </button>
                </div>
              </div>

              <div className="login-options">
                <label className="remember-option">
                  <input type="checkbox" id="remember" />
                  <span>Remember me</span>
                </label>

                <span className="secure-login">
                  <i className="bi bi-shield-lock-fill" />
                  Secure login
                </span>
              </div>

              {error && (
                <p className="login-error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="btn login-submit w-100"
                disabled={isLoading}
              >
                {isLoading ? 'Signing in...' : 'Sign in'}
                {!isLoading && <i className="bi bi-arrow-right" />}
              </button>
            </form>

            <Link to="/" className="back-home">
              <i className="bi bi-arrow-left" />
              Back to homepage
            </Link>
          </div>

          <p className="login-footnote">
            <i className="bi bi-lock-fill" />
            Your account details stay protected.
          </p>
        </section>
      </div>
    </main>
  );
}

export default Login;