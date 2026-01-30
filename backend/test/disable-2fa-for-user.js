/**
 * Script to disable 2FA for a user so they can set it up fresh
 * Usage: node test/disable-2fa-for-user.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const EMAIL = 'omarmassoud20012@gmail.com';

async function disable2FA() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/south-lebanon-aid');
    console.log('✅ Connected to MongoDB');

    const user = await User.findOne({ email: EMAIL });
    
    if (!user) {
      console.log(`❌ User with email ${EMAIL} not found`);
      process.exit(1);
    }

    console.log(`\n✅ Found user: ${user.email} (${user.role})`);

    if (!user.totpEnabled) {
      console.log('⚠️  2FA is already disabled for this user');
      process.exit(0);
    }

    // Reset 2FA fields
    user.totpEnabled = false;
    user.totpSecret = undefined;
    user.backupCodes = [];
    user.totpAttempts = 0;
    user.totpLockUntil = undefined;
    user.lastUsedTotpCode = undefined;
    user.lastUsedTotpTime = undefined;
    await user.save();

    console.log('\n✅ 2FA HAS BEEN DISABLED');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n📱 Now you can set up 2FA through the UI:');
    console.log('   1. Login to your account');
    console.log('   2. Go to Settings → Security tab');
    console.log('   3. Click "Enable Two-Factor Authentication"');
    console.log('   4. Scan the QR code with your authenticator app');
    console.log('   5. Enter the verification code');
    console.log('   6. Save your backup codes');
    console.log('\n🔐 Full user experience!\n');

    mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error);
    mongoose.connection.close();
    process.exit(1);
  }
}

disable2FA();
