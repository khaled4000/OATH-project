import React, { useState, useEffect } from 'react';
import ApiService from '../../services/api';
import './TwoFactorSetup.css';

const TwoFactorSetup = ({ onSetupComplete, isEnabled = false }) => {
  const [step, setStep] = useState(1);
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [backupCodes, setBackupCodes] = useState([]);
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showBackupCodes, setShowBackupCodes] = useState(false);

  // Step 1: Generate QR code
  const handleGenerateQR = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await ApiService.setup2FA();
      setQrCode(response.qrCode);
      setSecret(response.secret);
      setBackupCodes(response.backupCodes);
      setStep(2);
      setSuccess('QR code generated. Scan it with your authenticator app.');
    } catch (err) {
      setError(err.message || 'Failed to generate QR code');
    }
    setLoading(false);
  };

  // Step 2: Verify code and enable 2FA
  const handleVerifyAndEnable = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setError('Please enter a valid 6-digit code');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await ApiService.verify2FA(verificationCode, secret, backupCodes);
      setSuccess('✓ Two-factor authentication enabled successfully!');
      setStep(3);
      setTimeout(() => {
        if (onSetupComplete) onSetupComplete();
      }, 2000);
    } catch (err) {
      setError(err.message || 'Invalid code. Please try again.');
      setVerificationCode('');
    }
    setLoading(false);
  };

  // Disable 2FA
  const handleDisable = async () => {
    const confirmed = window.confirm('Are you sure you want to disable Two-Factor Authentication? This will make your account less secure.');
    if (!confirmed) return;

    setLoading(true);
    setError('');
    try {
      await ApiService.disable2FA();
      setSuccess('Two-factor authentication has been disabled');
      setTimeout(() => {
        if (onSetupComplete) onSetupComplete();
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to disable 2FA');
    }
    setLoading(false);
  };

  // Download backup codes
  const handleDownloadBackupCodes = () => {
    const content = `Two-Factor Authentication Backup Codes\n\n${backupCodes.join('\n')}\n\nKeep these codes in a safe place.`;
    const element = document.createElement('a');
    element.setAttribute(
      'href',
      'data:text/plain;charset=utf-8,' + encodeURIComponent(content)
    );
    element.setAttribute('download', '2fa-backup-codes.txt');
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (isEnabled) {
    return (
      <div className="two-factor-setup">
        <div className="setup-card enabled">
          <h3>
            <i className="fas fa-check-circle"></i> Two-Factor Authentication is Enabled
          </h3>
          <p>Your account is protected with two-factor authentication.</p>
          <button
            onClick={handleDisable}
            disabled={loading}
            className="btn btn-danger"
          >
            {loading ? 'Disabling...' : 'Disable 2FA'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="two-factor-setup">
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {step === 1 && (
        <div className="setup-card">
          <h3>
            <i className="fas fa-shield-alt"></i> Enable Two-Factor Authentication
          </h3>
          <p>
            Two-factor authentication adds an extra layer of security to your account.
            You'll need an authenticator app like Google Authenticator or Authy.
          </p>
          <button
            onClick={handleGenerateQR}
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? 'Generating...' : 'Start Setup'}
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="setup-card">
          <h3>
            <i className="fas fa-qrcode"></i> Step 1: Scan QR Code
          </h3>
          {qrCode && (
            <div className="qr-code-container">
              <img src={qrCode} alt="QR Code" className="qr-code" />
              <p className="help-text">
                Can't scan? Enter this code manually:
              </p>
              <code className="secret-code">{secret}</code>
            </div>
          )}

          <h3>
            <i className="fas fa-keyboard"></i> Step 2: Verify Code
          </h3>
          <p>Enter the 6-digit code from your authenticator app:</p>
          <input
            type="text"
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            maxLength="6"
            disabled={loading}
            inputMode="numeric"
            className="totp-input"
          />

          <button
            onClick={handleVerifyAndEnable}
            disabled={loading || !verificationCode}
            className="btn btn-primary"
          >
            {loading ? 'Verifying...' : 'Verify & Enable 2FA'}
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="setup-card success">
          <h3>
            <i className="fas fa-check-circle"></i> 2FA Enabled Successfully!
          </h3>
          <p>Your backup codes are essential for account recovery.</p>
          
          <div className="backup-codes-section">
            <button
              onClick={() => setShowBackupCodes(!showBackupCodes)}
              className="btn btn-secondary"
            >
              {showBackupCodes ? 'Hide' : 'Show'} Backup Codes
            </button>

            {showBackupCodes && (
              <div className="backup-codes-display">
                <p className="warning">
                  <i className="fas fa-exclamation-triangle"></i>
                  Save these codes in a secure location. Each code can only be used once.
                </p>
                <div className="codes-list">
                  {backupCodes.map((code, idx) => (
                    <div key={idx} className="code-item">
                      {code}
                    </div>
                  ))}
                </div>
                <button
                  onClick={handleDownloadBackupCodes}
                  className="btn btn-info"
                >
                  <i className="fas fa-download"></i> Download Codes
                </button>
              </div>
            )}
          </div>

          <p className="info-text">
            You can now use two-factor authentication to secure your account.
          </p>
        </div>
      )}
    </div>
  );
};

export default TwoFactorSetup;
