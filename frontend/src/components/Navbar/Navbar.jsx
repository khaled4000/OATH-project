import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../pages/authContext/AuthContext';
import { adminAuthStorage } from '../../utils/authStorage';
import SessionSwitcher from '../SessionSwitcher/SessionSwitcher';
import './Navbar.css';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  
  // Check for admin user in localStorage
  const [adminUser, setAdminUser] = useState(null);
  
  useEffect(() => {
    const authData = adminAuthStorage.getAuth();
    if (authData.isAuthenticated) {
      setAdminUser(authData.user);
    }
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleLanguage = () => {
    // Language toggle functionality
    console.log('Language toggle clicked');
  };

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  const handleLogout = () => {
    if (adminUser) {
      // Admin logout
      adminAuthStorage.clearAuth();
      setAdminUser(null);
      window.location.href = '/';
    } else {
      // Regular user logout
      logout();
    }
  };

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  // Minimize navbar on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setIsMinimized(true);
      } else {
        setIsMinimized(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Determine which user to display (admin takes precedence)
  const currentUser = adminUser || user;
  const isAdmin = !!adminUser;

  if (currentUser) {
    return (
      <nav className={`navbar navbar-authenticated ${isMinimized ? 'minimized' : ''}`}>
        <div className="nav-container">
          <div className="nav-minimal">
            <Link to="/" className="nav-logo-minimal">
              <img src="/images/logo.png" alt="Logo" className="navbar-logo-img" />
              <span>nahdat watan-نهضة وطن</span>
            </Link>
          </div>
          
          <div className="nav-actions">
            <SessionSwitcher />
            <Link 
              to={isAdmin ? '/admin/dashboard' : `/${currentUser.role}-dashboard`} 
              className="dashboard-link"
            >
              <i className="fas fa-tachometer-alt"></i>
              <span>Dashboard</span>
            </Link>
            
            <button onClick={handleLogout} className="logout-btn">
              <i className="fas fa-sign-out-alt"></i>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <img src="/images/logo.png" alt="Logo" className="navbar-logo-img-auth" />
          <span>nahdat watan-نهضة وطن</span>
        </Link>
        
        <ul className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
          <li><Link to="/" className="nav-link">Home</Link></li>
          <li><Link to="/about" className="nav-link">About</Link></li>
          <li><Link to="/register" className="nav-link">Register</Link></li>
          <li><Link to="/login" className="nav-link">Login</Link></li>
        </ul>
        
        <button className="nav-toggle" onClick={toggleMenu}>
          <span className={`bar ${isMenuOpen ? 'active' : ''}`}></span>
          <span className={`bar ${isMenuOpen ? 'active' : ''}`}></span>
          <span className={`bar ${isMenuOpen ? 'active' : ''}`}></span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
