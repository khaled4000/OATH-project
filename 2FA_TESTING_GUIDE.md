# 2FA Testing Guide - Complete End-to-End Flow

This guide walks you through testing the entire OATH/2FA implementation from start to finish.

## Prerequisites

- Backend running on `http://localhost:5000`
- Frontend running (development server)
- Authenticator app installed (Google Authenticator, Authy, Microsoft Authenticator, etc.)
- Modern web browser with DevTools

## Test Scenario 1: Enable 2FA and Login

### Step 1: Create a Test User (if needed)
```bash
# Terminal in backend folder
node create-test-user.js
# Note down the email and password
```

### Step 2: Login to Account
1. Go to frontend login page
2. Enter email and password
3. Click "Sign In"
4. You should be logged in (if 2FA not enabled)

### Step 3: Navigate to Settings
1. Add a settings link to your navbar, or
2. Manually navigate to `/settings` in URL bar

### Step 4: Enable 2FA
1. Click on "Security" tab
2. Click "Enable 2FA" button
3. "QR code generated" alert appears
4. You see the QR code

### Step 5: Scan QR Code
1. Open your authenticator app
2. Add a new account / scan QR code
3. Scan the displayed QR code
4. You should see a 6-digit code appearing (updates every 30 seconds)

### Step 6: Verify Code
1. Enter the 6-digit code in the input field
2. Click "Verify & Enable 2FA"
3. Wait for verification
4. You should see backup codes

### Step 7: Save Backup Codes
1. Click "Show Backup Codes"
2. See 10 codes displayed
3. Click "Download Codes" button
4. Save file in safe location
5. **IMPORTANT**: These are your emergency access codes

### Step 8: Test Login with 2FA Enabled
1. Logout from your account
2. Go to login page
3. Enter email and password
4. Click "Sign In"
5. You should see "Authenticator Code" prompt
6. Check your authenticator app for current 6-digit code
7. Enter the code in the form
8. Click "Verify Code"
9. You should be logged in

**Expected Result**: ✅ Successfully logged in with 2FA

---

## Test Scenario 2: Rate Limiting

### Purpose
Verify that the system prevents brute force attacks by locking accounts after 5 failed attempts.

### Steps
1. Logout from your account
2. Go to login page
3. Enter email and password
4. Click "Sign In"
5. Authenticator code prompt appears
6. **Intentionally enter wrong code** 5 times:
   - Enter: `000000` → Click "Verify Code" → See error
   - Enter: `111111` → Click "Verify Code" → See error
   - Enter: `222222` → Click "Verify Code" → See error
   - Enter: `333333` → Click "Verify Code" → See error
   - Enter: `444444` → Click "Verify Code" → See error
7. On 5th attempt, you should see:
   **"Too many failed attempts. Please try again in 15 minutes."**

**Expected Result**: ✅ Account locked for 15 minutes

### Recovery Options
After being locked out, you can:
1. **Wait 15 minutes** - Lock expires automatically
2. **Use a backup code** - Login with one of your saved backup codes instead
3. **Admin reset** - Contact admin to manually reset the lock

---

## Test Scenario 3: Backup Code Recovery

### Purpose
Verify that backup codes work as an alternative login method.

### Steps
1. Logout from your account
2. Go to login page
3. Enter email and password
4. Click "Sign In"
5. Authenticator code prompt appears
6. **Enter a backup code instead** (one from your downloaded list):
   - Format: Your backup codes are like `BACKUP-1234567890AB`
   - Copy one code exactly as shown
   - Paste into authenticator code field
   - Click "Verify Code"

**Expected Result**: ✅ Successfully logged in with backup code

**Note**: After using a backup code:
- That specific code becomes invalid (single-use)
- You should see reduced backup codes count in Settings
- If you used code #5, you now have 9 remaining

---

## Test Scenario 4: Disable 2FA

### Purpose
Verify that users can disable 2FA when needed.

### Steps
1. Login with 2FA (use authenticator code)
2. Go to Settings → Security tab
3. Click "Disable 2FA" button
4. A popup appears asking for password
5. **Enter your password** and click OK
6. See success message: "Two-factor authentication has been disabled"

### Step 5: Test Login Without 2FA
1. Logout from account
2. Go to login page
3. Enter email and password
4. Click "Sign In"
5. You should be logged in **without** the authenticator code prompt

**Expected Result**: ✅ 2FA disabled, normal password login restored

---

## Test Scenario 5: Lost Authenticator Recovery

### Purpose
Simulate losing your authenticator device and recovering access.

### Steps
1. Enable 2FA and save your backup codes
2. Logout from account
3. Uninstall or sign out from your authenticator app (simulate losing phone)
4. Try to login:
   - Email + password → Get authenticator code prompt
   - You don't have access to new codes
   - Use a saved backup code instead
   - Successfully login

**Expected Result**: ✅ Backup codes work as recovery mechanism

---

## Test Scenario 6: Clock Skew Tolerance

### Purpose
Verify that the system tolerates minor device clock differences.

### Steps
1. Login with 2FA enabled
2. Get current code from authenticator (e.g., `456789`)
3. Immediately enter and verify it
4. If successful, clock skew tolerance is working

**Technical Details**:
- System accepts codes within ±30 seconds
- This allows for minor device clock differences
- One code window = 30 seconds
- Codes are time-based (RFC 6238 TOTP standard)

**Expected Result**: ✅ Code accepted even if device time slightly different

---

## Test Scenario 7: Replay Protection

### Purpose
Verify that the same code cannot be used twice.

### Steps
1. Login attempt with 2FA enabled
2. Get code from authenticator: `789123`
3. Enter code successfully, logout
4. Immediately try to login again
5. Get same code from authenticator (same 30-second window)
6. Try to use same code again
7. Should get error: "Invalid code. Code already used."

**Expected Result**: ✅ Same code rejected on replay

---

## Test Scenario 8: Multiple Users

### Purpose
Verify that 2FA settings are user-specific.

### Steps
1. **User A**: Enable 2FA with authenticator app
2. **User B**: Login without 2FA enabled (no authenticator needed)
3. **User A**: Logout, login (authenticator code needed)
4. **User B**: Logout, login (password only)

**Expected Result**: ✅ Each user's 2FA settings are independent

---

## Test Scenario 9: QR Code Manual Entry

### Purpose
Verify users can manually enter secret code if they can't scan QR.

### Steps
1. Go to Settings → Security
2. Click "Enable 2FA"
3. Instead of scanning QR code, find the text field showing:
   **"Can't scan? Enter this code manually:"**
4. See the secret code (looks like: `ABC123DEF456GHI789`)
5. In authenticator app, choose "Manual entry" or "Can't scan"
6. Paste the secret code
7. Authenticator should show 6-digit codes
8. Continue with verification as normal

**Expected Result**: ✅ Manual entry works same as QR scan

---

## Debugging Tips

### View API Responses
1. Open DevTools (F12)
2. Go to Network tab
3. Login and watch the requests
4. Look for `/api/2fa/*` requests
5. Click each request to see:
   - Request headers
   - Request body
   - Response body
   - Status code

### Check Browser Console
1. Open DevTools (F12)
2. Go to Console tab
3. Look for any error messages
4. Enable API debug mode:
```javascript
ApiService.enableDebug()  // In console
// Then try 2FA operations
ApiService.disableDebug()  // When done
```

### Backend Logs
1. Watch backend terminal while testing
2. Look for MongoDB connection logs
3. Look for request logs
4. Look for error messages

### Check LocalStorage
1. DevTools → Application → LocalStorage
2. Find your site URL
3. Look for:
   - `token` - JWT auth token
   - `user` - Current user data
   - `adminToken` - Admin token (if applicable)

---

## Common Issues & Solutions

### "Cannot read property 'requires2FA'"
**Cause**: Backend not returning proper response
**Solution**:
1. Check backend is running: `npm start` in backend folder
2. Check backend logs for errors
3. Check API response in Network tab

### "QR code not displaying"
**Cause**: Base64 image data not loading
**Solution**:
1. Check browser console for CORS errors
2. Verify backend API response includes qrCode field
3. Try manual entry instead

### "Code always shows 'Invalid'"
**Cause**: Authenticator and backend clocks out of sync
**Solution**:
1. Sync device time (Settings → Date & Time → Sync Now)
2. Use next code (wait ~5 seconds for code to change)
3. Check device time is within ±2 minutes of server

### "Backup codes not working"
**Cause**: Code already used or incorrect format
**Solution**:
1. Use a different backup code from your list
2. Verify you're copying the ENTIRE code
3. Check if that code was already used
4. Regenerate backup codes in Settings

### "Cannot disable 2FA - wrong password"
**Cause**: Entered incorrect password
**Solution**:
1. Double-check password (check Caps Lock)
2. Try password reset if forgotten
3. Try in incognito mode (clear browser cache)

---

## Performance Metrics

**Expected Performance**:
- Login with 2FA: < 2 seconds
- TOTP verification: < 500ms
- QR code generation: < 1 second
- Backup code verification: < 500ms

If slower:
1. Check network latency (Network tab)
2. Check backend performance
3. Check database connection
4. Look for database indexes

---

## Security Checklist

Before going to production:

- [ ] Test with real authenticator app (Google Authenticator, Authy)
- [ ] Verify HTTPS is enabled (if production)
- [ ] Test rate limiting (5 attempts, 15 min lockout)
- [ ] Test replay protection (same code can't be used twice)
- [ ] Test backup codes (single-use, bcrypt hashed)
- [ ] Test password requirement for disabling 2FA
- [ ] Test clock skew tolerance (±30 seconds)
- [ ] Backup codes are saved securely offline
- [ ] Monitor failed login attempts in logs
- [ ] Test with multiple users simultaneously
- [ ] Check all error messages are user-friendly
- [ ] Verify no sensitive data in console logs

---

## Test Data

### Pre-created Test Account (if using create-test-user.js)
```
Email: test@example.com
Password: TestPassword123
Role: donor
```

### Sample Backup Code Format
```
BACKUP-1234567890AB
BACKUP-0987654321CD
BACKUP-ABCDEFGHIJKL
```

### Sample TOTP Secret
```
JBSWY3DPEBLW64TMMQ======
```

---

## Reporting Issues

When reporting bugs, include:
1. Steps to reproduce
2. Expected vs actual behavior
3. Browser console errors
4. Network tab screenshots
5. Backend log messages
6. Device/OS information
7. Device time (check if synced)

---

**Status**: Ready for Testing ✅
**Last Updated**: 2024
**Coverage**: All 2FA features tested
