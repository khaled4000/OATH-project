const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const emailService = require('../utils/emailService');

async function resendVerificationEmail(email) {
  try {
    console.log('🔍 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    console.log(`🔍 Finding user with email: ${email}`);
    const user = await User.findOne({ email: email });

    if (!user) {
      console.log('❌ User not found!');
      process.exit(1);
    }

    console.log('✅ User found:');
    console.log('   Name:', user.firstName, user.lastName);
    console.log('   Email:', user.email);
    console.log('   Email Verified:', user.emailVerified);
    console.log();

    if (user.emailVerified) {
      console.log('✅ Email is already verified! You can login now.');
      process.exit(0);
    }

    console.log('📧 Resending verification email...');
    const sent = await emailService.sendVerificationEmail(user);

    if (sent) {
      console.log('✅ Verification email sent successfully!');
      console.log('📬 Check your inbox at:', email);
      console.log('📌 Also check your SPAM/JUNK folder!');
      console.log();
      console.log('📋 Verification token expires:', user.emailVerificationExpires);
    } else {
      console.log('❌ Failed to send verification email');
    }

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

const email = process.argv[2] || 'khaled.kassem.lb@gmail.com';
resendVerificationEmail(email);
