const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

async function checkUser(email) {
  try {
    console.log('🔍 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    console.log(`🔍 Finding user with email: ${email}`);
    const user = await User.findOne({ email: email });

    if (!user) {
      console.log('❌ User not found!');
      console.log('💡 You need to REGISTER first, not login.');
      console.log('   Go to the register page and create an account.');
    } else {
      console.log('✅ User found:');
      console.log('   Name:', user.firstName, user.lastName);
      console.log('   Email:', user.email);
      console.log('   Role:', user.role);
      console.log('   Email Verified:', user.emailVerified ? '✅ YES' : '❌ NO');
      console.log('   Has Verification Token:', user.emailVerificationToken ? 'YES' : 'NO');
      console.log('   Token Expires:', user.emailVerificationExpires || 'N/A');
      console.log();

      if (user.emailVerified) {
        console.log('✅ This email is already verified! You can login now.');
      } else {
        console.log('⚠️  This email is NOT verified yet.');
        console.log('   Check your spam/junk folder for the verification email.');
        console.log('   Email should be sent to:', email);
      }
    }

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

const email = process.argv[2] || 'khaled.kassem.lb@gmail.com';
checkUser(email);
