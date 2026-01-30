/**
 * Script to manually verify a user's email
 * Usage: node test/verify-user-email.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const EMAIL = 'omarmassoud20012@gmail.com';

async function verifyEmail() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/south-lebanon-aid');
    console.log('✅ Connected to MongoDB');

    const user = await User.findOne({ email: EMAIL });
    
    if (!user) {
      console.log(`❌ User with email ${EMAIL} not found`);
      process.exit(1);
    }

    if (user.emailVerified) {
      console.log(`✅ Email already verified for ${EMAIL}`);
      mongoose.connection.close();
      process.exit(0);
    }

    user.emailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    console.log(`✅ Email verified successfully for ${EMAIL}`);
    console.log('\n📱 You can now login and test 2FA!');
    console.log(`   Go to: http://localhost:5174/login`);
    console.log(`   Email: ${EMAIL}`);
    console.log(`   Password: [your password]`);
    
    mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error);
    mongoose.connection.close();
    process.exit(1);
  }
}

verifyEmail();
