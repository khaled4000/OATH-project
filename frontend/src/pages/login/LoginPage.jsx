import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../authContext/AuthContext";
import { adminAuthStorage } from "../../utils/authStorage";
import Navbar from "../../components/Navbar/Navbar";
import "./Login.css";

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [totpCode, setTotpCode] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState("error");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [requires2FA, setRequires2FA] = useState(false);
  const [currentEmail, setCurrentEmail] = useState("");

  const navigate = useNavigate();
  const { login, user } = useAuth();

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // If 2FA is required, handle TOTP code submission
    if (requires2FA) {
      if (!totpCode || totpCode.length !== 6) {
        setAlertMessage("Please enter a valid 6-digit code from your authenticator");
        setAlertType("error");
        setShowAlert(true);
        return;
      }

      setIsLoading(true);

      try {
        const response = await login(currentEmail, formData.password, totpCode);
        
        setAlertMessage("Login successful! Redirecting to your dashboard...");
        setAlertType("success");
        setShowAlert(true);

        setTimeout(() => {
          const userData = JSON.parse(localStorage.getItem("user"));
          const actualUserType = userData?.userType || userData?.role;

          if (actualUserType === "family") {
            navigate("/family-dashboard", { replace: true });
          } else if (actualUserType === "donor") {
            navigate("/donor-dashboard", { replace: true });
          } else if (actualUserType === "checker") {
            navigate("/checker-dashboard", { replace: true });
          } else {
            navigate("/", { replace: true });
          }
        }, 1000);
      } catch (error) {
        // Check if it's a rate limit error
        if (error.message && error.message.includes("locked out")) {
          setAlertMessage("Too many failed attempts. Please try again in 15 minutes.");
          setAlertType("error");
        } else {
          setAlertMessage(error.message || "Invalid authenticator code. Please try again.");
          setAlertType("error");
        }
        setShowAlert(true);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // Initial login attempt
    if (!formData.email || !formData.password) {
      setAlertMessage("Please fill in all fields!");
      setAlertType("error");
      setShowAlert(true);
      return;
    }

    setIsLoading(true);

    try {
      // Regular user login
      const response = await login(formData.email, formData.password);
      
      // Check if 2FA is required
      if (response && response.requires2FA) {
        setRequires2FA(true);
        setCurrentEmail(formData.email);
        setTotpCode("");
        setAlertMessage("2FA required. Please enter the 6-digit code from your authenticator app.");
        setAlertType("info");
        setShowAlert(true);
        setIsLoading(false);
        return;
      }
      
      setAlertMessage("Login successful! Redirecting to your dashboard...");
      setAlertType("success");
      setShowAlert(true);

      setTimeout(() => {
        const userData = JSON.parse(localStorage.getItem("user"));
        const actualUserType = userData?.userType || userData?.role;

        if (actualUserType === "family") {
          navigate("/family-dashboard", { replace: true });
        } else if (actualUserType === "donor") {
          navigate("/donor-dashboard", { replace: true });
        } else if (actualUserType === "checker") {
          navigate("/checker-dashboard", { replace: true });
        } else {
          navigate("/", { replace: true });
        }
      }, 1000);
    } catch (error) {
      setAlertMessage(
        error.message ||
          "Login failed. Please check your credentials and try again."
      );
      setAlertType("error");
      setShowAlert(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-hide alerts after 5 seconds
  React.useEffect(() => {
    if (showAlert) {
      const timer = setTimeout(() => {
        setShowAlert(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showAlert]);

  return (
    <div className="login-page">
      <Navbar />
      <section className="login-section">
        <div className="container">
          <div className="login-container">
            <div className="login-header">
              <h1>
                <i className="fas fa-sign-in-alt"></i>
                Welcome Back
              </h1>
              <p>
                Sign in to your account to continue helping rebuild South Lebanon
              </p>
            </div>

            <div className="login-form">
              {showAlert && (
                <div className={`alert alert-${alertType}`}>
                  <i
                    className={`fas ${
                      alertType === "success"
                        ? "fa-check-circle"
                        : "fa-exclamation-triangle"
                    }`}
                  ></i>
                  {alertMessage}
                  <button
                    className="alert-close"
                    onClick={() => setShowAlert(false)}
                    aria-label="Close alert"
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {!requires2FA ? (
                  <>
                    <div className="form-group">
                      <label htmlFor="email">
                        <i className="fas fa-envelope"></i>
                        Email Address
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        disabled={isLoading}
                        placeholder="Enter your email address"
                        autoComplete="email"
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="password">
                        <i className="fas fa-lock"></i>
                        Password
                      </label>
                      <div className="password-input-container">
                        <input
                          type={showPassword ? "text" : "password"}
                          id="password"
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          required
                          disabled={isLoading}
                          placeholder="Enter your password"
                          autoComplete="current-password"
                        />
                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() => setShowPassword(!showPassword)}
                          disabled={isLoading}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                        >
                          <i
                            className={`fas fa-eye${
                              showPassword ? "-slash" : ""
                            }`}
                          ></i>
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="form-group">
                    <label htmlFor="totpCode">
                      <i className="fas fa-shield-alt"></i>
                      Authenticator Code
                    </label>
                    <input
                      type="text"
                      id="totpCode"
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      maxLength="6"
                      disabled={isLoading}
                      autoComplete="off"
                      inputMode="numeric"
                      className="totp-input"
                      style={{ letterSpacing: '0.5em', fontSize: '1.2em', textAlign: 'center' }}
                    />
                    <p className="form-help-text">
                      Enter the 6-digit code from your authenticator app (Google Authenticator, Authy, etc.)
                    </p>
                  </div>
                )}

                <div className="form-actions">
                  <button
                    type="submit"
                    className="login-btn"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i>
                        {requires2FA ? "Verifying Code..." : "Signing In..."}
                      </>
                    ) : (
                      <>
                        <i className="fas fa-sign-in-alt"></i>
                        {requires2FA ? "Verify Code" : "Sign In"}
                      </>
                    )}
                  </button>
                </div>
              </form>

              <div className="login-footer">
                <p>
                  Don't have an account?
                  <Link to="/register" className="register-link">
                    Create one here
                  </Link>
                </p>

                <div className="login-help">
                  <Link to="/forgot-password" className="forgot-link">
                    <i className="fas fa-question-circle"></i>
                    Forgot your password?
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LoginPage;
