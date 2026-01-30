const express = require('express');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Helper function to generate backup codes
const generateBackupCodes = () => {
  const codes = [];
  for (let i = 0; i < 10; i++) {
    codes.push(Math.random().toString(36).substring(2, 10).toUpperCase());
  }
  return codes;
};

// Helper function to hash backup codes
const hashBackupCodes = async (codes) => {
  const hashedCodes = [];
  for (const code of codes) {
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(code, salt);
    hashedCodes.push(hashed);
  }
  return hashedCodes;
};

/**
 * POST /api/2fa/setup
 * Generate TOTP secret and QR code
 * User must be authenticated
 */
router.post('/setup', auth, async (req, res) => {
  try {
    const user = req.user;

    // Check if user already has 2FA enabled
    if (user.totpEnabled) {
      return res.status(400).json({
        message: '2FA is already enabled for this account. Disable it first to set up again.',
      });
    }

    // Generate TOTP secret
    const secret = speakeasy.generateSecret({
      name: `nahdat watan-نهضه وطن (${user.email})`,
      issuer: 'nahdat watan',
      length: 32,
    });

    // Generate QR code
    const qrCode = await QRCode.toDataURL(secret.otpauth_url);

    // Generate backup codes
    const backupCodes = generateBackupCodes();

    res.status(200).json({
      message: '2FA setup initiated',
      secret: secret.base32,
      qrCode,
      backupCodes,
      manualEntryKey: secret.base32,
      note: 'Please save these backup codes in a safe place. You can use them if you lose access to your authenticator app.',
    });
  } catch (error) {
    console.error(' 2FA Setup Error:', error);
    res.status(500).json({ message: 'Error setting up 2FA' });
  }
});

/**
 * POST /api/2fa/verify
 * Verify TOTP code and enable 2FA
 * User must be authenticated
 */
router.post('/verify', auth, async (req, res) => {
  try {
    const { totpCode, secret, backupCodes } = req.body;
    const user = req.user;

    // Validation
    if (!totpCode || !secret || !backupCodes || backupCodes.length === 0) {
      return res.status(400).json({
        message: 'Missing required fields: totpCode, secret, backupCodes',
      });
    }

    // Verify TOTP code
    const isValid = speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token: totpCode,
      window: 2, // Allow ±30 seconds (2 * 30-second windows)
    });

    if (!isValid) {
      return res.status(400).json({
        message: 'Invalid TOTP code. Please try again.',
      });
    }

    // Hash backup codes
    const hashedBackupCodes = await hashBackupCodes(backupCodes);

    // Update user
    user.totpSecret = secret;
    user.totpEnabled = true;
    user.backupCodes = hashedBackupCodes;
    user.totpAttempts = 0;
    user.totpLockUntil = null;

    await user.save();
// Respond with success
    res.status(200).json({
      message: '2FA enabled successfully',
      backupCodes, // Return plaintext once more for user to save
      note: 'Your authenticator app is now linked. Keep your backup codes safe!',
    });
  } catch (error) {
    console.error('2FA Verify Error:', error);
    res.status(500).json({ message: 'Error verifying 2FA' });
  }
});

/**
 * POST /api/2fa/disable
 * Disable 2FA for user
 * User must be authenticated
 */
router.post('/disable', auth, async (req, res) => {
  try {
    const user = req.user;

    // Disable 2FA
    user.totpEnabled = false;
    user.totpSecret = null;
    user.backupCodes = [];
    user.totpAttempts = 0;
    user.totpLockUntil = null;
    user.lastUsedTotpCode = null;
    user.lastUsedTotpTime = null;

    await user.save();

    res.status(200).json({
      message: '2FA disabled successfully',
    });
  } catch (error) {
    console.error(' 2FA Disable Error:', error);
    res.status(500).json({ message: 'Error disabling 2FA' });
  }
});

/**
 * POST /api/2fa/verify-backup-code
 * Verify and use a backup code
 * Called during login if TOTP code invalid or lost
 */
router.post('/verify-backup-code', async (req, res) => {
  try {
    const { email, backupCode } = req.body;

    if (!email || !backupCode) {
      return res.status(400).json({
        message: 'Email and backup code required',
      });
    }

    const user = await User.findOne({ email, isActive: true });
    if (!user || !user.totpEnabled) {
      return res.status(401).json({
        message: 'Invalid email or 2FA not enabled',
      });
    }

    // Check lockout
    if (user.isLockedOut()) {
      return res.status(429).json({
        message: 'Too many failed attempts. Please try again later.',
      });
    }

    // Find matching backup code
    let codeFound = false;
    for (let i = 0; i < user.backupCodes.length; i++) {
      const match = await bcrypt.compare(backupCode, user.backupCodes[i]);
      if (match) {
        codeFound = true;
        // Remove used code
        user.backupCodes.splice(i, 1);
        break;
      }
    }

    if (!codeFound) {
      await user.incrementTotpAttempts();
      return res.status(401).json({
        message: 'Invalid backup code',
      });
    }

    // Reset attempts
    await user.resetTotpAttempts();

    res.status(200).json({
      message: 'Backup code verified successfully',
      codesRemaining: user.backupCodes.length,
      note: `You have ${user.backupCodes.length} backup codes remaining`,
    });
  } catch (error) {
    console.error(' Backup Code Verify Error:', error);
    res.status(500).json({ message: 'Error verifying backup code' });
  }
});

/**
 * GET /api/2fa/status
 * Check 2FA status for current user
 */
router.get('/status', auth, async (req, res) => {
  try {
    const user = req.user;

    res.status(200).json({
      totpEnabled: user.totpEnabled,
      backupCodesRemaining: user.backupCodes.length,
      isLockedOut: user.isLockedOut(),
    });
  } catch (error) {
    console.error(' 2FA Status Error:', error);
    res.status(500).json({ message: 'Error checking 2FA status' });
  }
});

module.exports = router;
