#!/usr/bin/env node

/**
 * OATH/2FA Backend Testing Script
 * Run this to verify all 2FA endpoints are working
 */

const http = require('http');

const BASE_URL = 'http://localhost:5000';

// Test data
let testUser = {
  email: 'oath-test@example.com',
  password: 'Test123456!',
  firstName: 'OATH',
  lastName: 'Tester',
};

let testToken = null;
let testSecret = null;
let testBackupCodes = [];

// Helper function for HTTP requests
function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(path, BASE_URL);
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || 80,
      path: urlObj.pathname + urlObj.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => (data += chunk));
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, body: json });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

// Test functions
async function testHealth() {
  console.log('\n📋 Testing Server Health...');
  const res = await request('GET', '/api/health');
  console.log(`Status: ${res.status}`);
  console.log('✅ Server is running' + (res.status === 200 ? ' and healthy' : ''));
}

async function testRegister() {
  console.log('\n📝 Testing User Registration...');
  const res = await request('POST', '/api/auth/register', {
    firstName: testUser.firstName,
    lastName: testUser.lastName,
    email: testUser.email,
    password: testUser.password,
    role: 'donor',
    phone: '123456789',
    address: 'Test Address',
  });
  
  if (res.status === 201 || res.status === 400) {
    console.log(`Status: ${res.status}`);
    if (res.body.token) {
      testToken = res.body.token;
      console.log('✅ User registered or already exists');
    } else if (res.body.message && res.body.message.includes('already exists')) {
      console.log('⚠️  User already exists');
      // Try login instead
      await testLogin();
    }
  }
}

async function testLogin() {
  console.log('\n🔐 Testing Login (without 2FA)...');
  const res = await request('POST', '/api/auth/login', {
    email: testUser.email,
    password: testUser.password,
  });
  
  console.log(`Status: ${res.status}`);
  
  if (res.status === 200) {
    testToken = res.body.token;
    console.log('✅ Login successful');
    console.log(`   Token: ${testToken.substring(0, 20)}...`);
  } else if (res.status === 403) {
    console.log('⚠️  Email verification required');
    console.log('   Please verify your email and try again');
  } else {
    console.log('❌ Login failed:', res.body.message);
  }
}

async function test2FASetup() {
  if (!testToken) {
    console.log('❌ Cannot test 2FA setup: No valid token');
    return;
  }

  console.log('\n🔧 Testing 2FA Setup...');
  const res = await request('POST', '/api/2fa/setup', null, testToken);
  
  console.log(`Status: ${res.status}`);
  
  if (res.status === 200) {
    console.log('✅ 2FA setup successful');
    testSecret = res.body.secret;
    testBackupCodes = res.body.backupCodes;
    console.log(`   Secret: ${testSecret}`);
    console.log(`   Manual Key: ${res.body.manualEntryKey}`);
    console.log(`   QR Code: ${res.body.qrCode.substring(0, 50)}...`);
    console.log(`   Backup Codes Count: ${testBackupCodes.length}`);
    console.log('\n   ⚠️  ACTION REQUIRED: Scan the QR code with Google Authenticator');
    console.log('   or enter this key manually:');
    console.log(`   ${testSecret}`);
  } else {
    console.log('❌ 2FA setup failed:', res.body.message);
  }
}

async function test2FAStatus() {
  if (!testToken) {
    console.log('❌ Cannot test 2FA status: No valid token');
    return;
  }

  console.log('\n📊 Testing 2FA Status...');
  const res = await request('GET', '/api/2fa/status', null, testToken);
  
  console.log(`Status: ${res.status}`);
  
  if (res.status === 200) {
    console.log('✅ 2FA status retrieved');
    console.log(`   Enabled: ${res.body.totpEnabled}`);
    console.log(`   Backup Codes Remaining: ${res.body.backupCodesRemaining}`);
    console.log(`   Is Locked Out: ${res.body.isLockedOut}`);
  } else {
    console.log('❌ 2FA status check failed:', res.body.message);
  }
}

async function runTests() {
  console.log('🚀 OATH/2FA Backend Testing Suite');
  console.log('==================================');

  try {
    await testHealth();
    await testRegister();
    if (!testToken) {
      await testLogin();
    }
    await test2FASetup();
    await test2FAStatus();

    console.log('\n==================================');
    console.log('✅ All basic tests completed!');
    console.log('\n📌 Next Steps:');
    console.log('1. Scan the QR code with Google Authenticator');
    console.log('2. Save your backup codes in a safe place');
    console.log('3. Run the TOTP verification test with your authenticator code');
    console.log('\n💡 Tip: Test TOTP verification by calling:');
    console.log('   POST /api/2fa/verify with your 6-digit code from Google Authenticator');

  } catch (error) {
    console.error('❌ Test error:', error.message);
  }
}

// Run tests
runTests();
