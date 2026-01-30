/**
 * Script to enable 2FA for a specific user
 * This will help you test the 2FA functionality
 * 
 * Usage: node test/enable-2fa-for-user.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const User = require('../models/User');

const EMAIL = 'omarmassoud20012@gmail.com';

async function enable2FA() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/south-lebanon-aid');
    console.log('✅ Connected to MongoDB');

    // Find the user
    const user = await User.findOne({ email: EMAIL });
    
    if (!user) {
      console.log(`❌ User with email ${EMAIL} not found`);
      process.exit(1);
    }

    console.log(`\n✅ Found user: ${user.email} (${user.role})`);

    // Check if 2FA is already enabled
    if (user.totpEnabled) {
      console.log('⚠️  2FA is already enabled for this user');
      console.log(`\n📱 TOTP Secret: ${user.totpSecret}`);
      console.log('\n🔐 You can use this secret in your authenticator app');
      process.exit(0);
    }

    // Generate TOTP secret
    const secret = speakeasy.generateSecret({
      name: `Nahdat Watan (${user.email})`,
      issuer: 'Nahdat Watan',
      length: 32,
    });

    console.log('\n🔑 Generated new TOTP secret');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    // Generate QR code
    const qrCode = await QRCode.toDataURL(secret.otpauth_url);
    
    // Save QR code as ASCII art for terminal display
    const qrTerminal = await QRCode.toString(secret.otpauth_url, { type: 'terminal', small: true });
    console.log('\n📱 SCAN THIS QR CODE WITH YOUR AUTHENTICATOR APP:');
    console.log(qrTerminal);

    console.log('\n📋 MANUAL ENTRY KEY (if you can\'t scan QR code):');
    console.log(`   ${secret.base32}`);

    // Generate backup codes
    const backupCodes = [];
    for (let i = 0; i < 10; i++) {
      backupCodes.push(Math.random().toString(36).substring(2, 10).toUpperCase());
    }

    console.log('\n🔐 BACKUP CODES (Save these in a safe place!):');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    backupCodes.forEach((code, index) => {
      console.log(`   ${(index + 1).toString().padStart(2, '0')}. ${code}`);
    });

    // Hash backup codes for storage
    const bcrypt = require('bcryptjs');
    const hashedBackupCodes = [];
    for (const code of backupCodes) {
      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash(code, salt);
      hashedBackupCodes.push(hashed);
    }

    // Update user with 2FA settings
    user.totpSecret = secret.base32;
    user.totpEnabled = true;
    user.backupCodes = hashedBackupCodes;
    await user.save();

    console.log('\n✅ 2FA HAS BEEN ENABLED FOR THIS USER');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n📱 NEXT STEPS TO TEST 2FA:');
    console.log('   1. Scan the QR code above with Google Authenticator or Authy');
    console.log('   2. Go to http://localhost:5174/login');
    console.log('   3. Login with:');
    console.log(`      Email: ${EMAIL}`);
    console.log('      Password: [your password]');
    console.log('   4. After entering email/password, you\'ll be asked for a 6-digit code');
    console.log('   5. Enter the code from your authenticator app');
    console.log('\n💡 TIP: The code changes every 30 seconds\n');

    mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error);
    mongoose.connection.close();
    process.exit(1);
  }
}

enable2FA();
