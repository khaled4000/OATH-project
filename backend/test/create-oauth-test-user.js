const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');
require('dotenv').config();

// Import User model
const User = require('../models/User');

async function createTestUser() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const testEmail = 'oauth-test@example.com';
    const testPassword = 'OAuth123456';

    // Delete existing test user
    const deleted = await User.deleteOne({ email: testEmail });
    if (deleted.deletedCount > 0) {
      console.log('🗑️  Deleted existing test user');
    }

    // Hash password
    const hashedPassword = await bcryptjs.hash(testPassword, 10);

    // Create new user with ALL required fields
    const newUser = new User({
      firstName: 'Test',
      lastName: 'User',
      email: testEmail,
      password: hashedPassword,
      role: 'donor',
      userType: 'donor',
      isVerified: true,
      emailVerified: true,
      isActive: true,
      totpEnabled: false,
      backupCodes: [],
      totpAttempts: 0,
      phone: '',
      address: ''
    });

    await newUser.save();

    console.log('\n' + '='.repeat(50));
    console.log('✅ TEST USER CREATED SUCCESSFULLY');
    console.log('='.repeat(50));
    console.log('\n📧 Email:    ' + testEmail);
    console.log('🔐 Password: ' + testPassword);
    console.log('👤 Role:     donor');
    console.log('✔️  Verified: Yes');
    console.log('🔒 2FA:      NOT ENABLED (ready to setup)');
    console.log('\n' + '='.repeat(50));
    console.log('Ready for OAUTH testing! ✨');
    console.log('='.repeat(50) + '\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createTestUser();
