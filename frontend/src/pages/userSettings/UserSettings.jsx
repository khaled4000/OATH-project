import React, { useState, useEffect } from 'react';
import { useAuth } from '../../pages/authContext/AuthContext';
import ApiService from '../../services/api';
import TwoFactorSetup from '../../components/TwoFactorSetup/TwoFactorSetup';
import './UserSettings.css';

const UserSettings = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('security');
  const [twoFAStatus, setTwoFAStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    loadTwoFAStatus();
  }, []);

  const loadTwoFAStatus = async () => {
    setLoading(true);
    setError('');
    try {
      const status = await ApiService.get2FAStatus();
      setTwoFAStatus(status);
    } catch (err) {
      console.error('Error loading 2FA status:', err);
      setError('Failed to load security settings');
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  const handleSetupComplete = () => {
    setSuccessMessage('Security settings updated successfully!');
    loadTwoFAStatus();
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  if (!user) {
    return (
      <div className="user-settings">
        <div className="alert alert-error">Please login to access settings</div>
      </div>
    );
  }

  return (
    <div className="user-settings">
      <div className="settings-container">
        <div className="settings-header">
          <h1>Account Settings</h1>
          <div className="header-right">
            <div className="active-session-label">
              <i className="fas fa-desktop"></i>
              <span>Current Device - Active</span>
            </div>
            <button className="btn btn-logout" onClick={handleLogout}>
              <i className="fas fa-sign-out-alt"></i> Logout
            </button>
          </div>
        </div>

        <div className="settings-wrapper">
          {/* Sidebar Navigation */}
          <div className="settings-sidebar">
            <nav className="settings-nav">
              <button
                className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => setActiveTab('profile')}
              >
                <i className="fas fa-user"></i> Profile
              </button>
              <button
                className={`nav-item ${activeTab === 'security' ? 'active' : ''}`}
                onClick={() => setActiveTab('security')}
              >
                <i className="fas fa-shield-alt"></i> Security
              </button>
              <button
                className={`nav-item ${activeTab === 'notifications' ? 'active' : ''}`}
                onClick={() => setActiveTab('notifications')}
              >
                <i className="fas fa-bell"></i> Notifications
              </button>
            </nav>
          </div>

          {/* Settings Content */}
          <div className="settings-content">
            {error && <div className="alert alert-error">{error}</div>}
            {successMessage && <div className="alert alert-success">{successMessage}</div>}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="tab-content">
                <h2>Profile Information</h2>
                <div className="profile-info">
                  <div className="info-group">
                    <label>Email Address</label>
                    <input type="email" value={user.email || ''} disabled />
                  </div>
                  <div className="info-group">
                    <label>Role</label>
                    <input
                      type="text"
                      value={user.role || 'Unknown'}
                      disabled
                    />
                  </div>
                  <div className="info-group">
                    <label>Account Status</label>
                    <div className="status-badge">
                      {user.isVerified ? (
                        <>
                          <i className="fas fa-check-circle"></i> Verified
                        </>
                      ) : (
                        <>
                          <i className="fas fa-clock"></i> Pending Verification
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="tab-content">
                <h2>Security Settings</h2>

                {loading ? (
                  <div className="loading">Loading security settings...</div>
                ) : (
                  <>
                    {/* Two-Factor Authentication */}
                    <div className="security-section">
                      <h3>Two-Factor Authentication (2FA)</h3>
                      <p className="section-description">
                        Add an extra layer of security to your account with two-factor authentication
                      </p>

                      {twoFAStatus && twoFAStatus.totpEnabled ? (
                        <div className="security-status enabled">
                          <div className="status-header">
                            <i className="fas fa-check-circle"></i>
                            <span>2FA is Enabled</span>
                          </div>
                          <p className="backup-codes-info">
                            Remaining backup codes: <strong>{twoFAStatus.backupCodesRemaining}</strong>
                          </p>
                          {twoFAStatus.backupCodesRemaining < 3 && (
                            <div className="warning-banner">
                              <i className="fas fa-exclamation-triangle"></i>
                              You have less than 3 backup codes remaining. Consider regenerating them.
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="security-status disabled">
                          <i className="fas fa-exclamation-circle"></i>
                          <span>2FA is Not Enabled</span>
                        </div>
                      )}

                      <TwoFactorSetup
                        isEnabled={twoFAStatus && twoFAStatus.totpEnabled}
                        onSetupComplete={handleSetupComplete}
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="tab-content">
                <h2>Notification Preferences</h2>
                <div className="notification-settings">
                  <div className="notification-item">
                    <div>
                      <h4>Email Notifications</h4>
                      <p>Receive updates about your account activity via email</p>
                    </div>
                    <input type="checkbox" defaultChecked disabled />
                  </div>
                  <div className="notification-item">
                    <div>
                      <h4>Security Alerts</h4>
                      <p>Get notified of login attempts and security changes</p>
                    </div>
                    <input type="checkbox" defaultChecked disabled />
                  </div>
                </div>
                <p className="disabled-text">
                  <i className="fas fa-info-circle"></i>
                  Notification settings will be available soon
                </p>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default UserSettings;
