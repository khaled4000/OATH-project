const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

async function verifyUserEmail(email) {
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
    console.log('   Role:', user.role);
    console.log('   Email Verified:', user.emailVerified);
    console.log('   Verification Token:', user.emailVerificationToken || 'None');
    console.log();

    if (user.emailVerified) {
      console.log('✅ Email is already verified!');
    } else {
      console.log('📧 Verifying email manually...');
      user.emailVerified = true;
      user.emailVerificationToken = undefined;
      user.emailVerificationExpires = undefined;
      await user.save();
      console.log('✅ Email verified successfully!');
      console.log('\n🎉 You can now login with this account!');
    }

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Get email from command line argument
const email = process.argv[2];

if (!email) {
  console.log('Usage: node verify-user-manual.js <email>');
  console.log('Example: node verify-user-manual.js user@example.com');
  process.exit(1);
}

verifyUserEmail(email);
