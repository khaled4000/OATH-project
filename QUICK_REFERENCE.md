# 2FA Quick Reference Card

## API Endpoints Summary

```
POST   /api/2fa/setup                   → Generate QR code
POST   /api/2fa/verify                  → Enable 2FA
POST   /api/2fa/disable                 → Disable 2FA
POST   /api/2fa/verify-backup-code      → Emergency login
GET    /api/2fa/status                  → Check 2FA status
```

## Frontend Components

```javascript
// API Methods
import ApiService from './services/api';
ApiService.setup2FA()                           // Start setup
ApiService.verify2FA(code, secret, backup)      // Confirm 2FA
ApiService.disable2FA(password)                 // Turn off 2FA
ApiService.verify2FABackupCode(email, code)    // Use backup
ApiService.get2FAStatus()                       // Check status

// Components
import TwoFactorSetup from './components/TwoFactorSetup'
import UserSettings from './pages/userSettings/UserSettings'

// Context
const { login } = useAuth()
login(email, password, totpCode)  // Login with optional 2FA code
```

## Database Fields

```javascript
User Schema:
  totpEnabled: Boolean
  totpSecret: String (base32)
  backupCodes: [String] (bcrypt hashed)
  totpAttempts: Number (failed attempts counter)
  totpLockUntil: Date (rate limit expires)
  lastUsedTotpCode: String (replay protection)
  lastUsedTotpTime: Number (code timestamp)
```

## State Variables (LoginPage)

```javascript
const [totpCode, setTotpCode] = useState("")        // User's entered code
const [requires2FA, setRequires2FA] = useState(false) // Need code?
const [currentEmail, setCurrentEmail] = useState("")  // For 2FA flow
```

## Security Constants

| Feature | Value |
|---------|-------|
| TOTP Window | 30 seconds |
| Time Tolerance | ±30 seconds |
| Attempt Limit | 5 failed tries |
| Lockout Duration | 15 minutes |
| Replay Window | 60 seconds |
| Code Length | 6 digits |
| Backup Codes | 10 per setup |
| Bcrypt Cost | 10 rounds |

## Common Responses

```json
// 2FA Setup Response
{
  "qrCode": "data:image/png;base64,...",
  "secret": "ABC123DEF456...",
  "backupCodes": ["CODE1", "CODE2", ...]
}

// Login Needs 2FA
{ "requires2FA": true }

// Login Success
{
  "token": "jwt.token.here",
  "user": { "id": "...", "email": "...", "role": "..." }
}

// Rate Limited
{ "error": "Too many failed attempts. Please try again in 15 minutes." }
```

## Testing Scenarios

```
✓ Enable 2FA: Setup → Scan → Enter Code → Save Backup Codes
✓ Login with 2FA: Email+Pass → TOTP Code → Success
✓ Backup Code: Email+Pass → Use Backup Instead of TOTP → Success
✓ Rate Limit: 5 wrong codes → Locked 15 min
✓ Disable 2FA: Password verification → 2FA off
```

## Error Handling

```javascript
try {
  await ApiService.verify2FA(code, secret, backupCodes)
} catch (error) {
  // Possible errors:
  // "Invalid code. Please try again."
  // "Too many failed attempts. Please try again in 15 minutes."
  // "Code has already been used."
  // "Invalid backup code."
  // "2FA already enabled."
}
```

## Environment Setup

```bash
# Backend
npm install speakeasy qrcode
npm start

# Frontend
npm install
npm run dev

# Test
node test/test-oauth-2fa.js
```

## Debug Mode

```javascript
// Enable in console
ApiService.enableDebug()

// Check localStorage
localStorage.getItem('token')
localStorage.getItem('user')

// Disable when done
ApiService.disableDebug()
```

## User Flows

### Setup Flow
```
Settings → Security → Enable 2FA → Scan QR → Enter Code → Save Codes
```

### Login Flow
```
Email + Password → Check 2FA → If Yes: Enter Code → Success
```

### Recovery Flow
```
Login → Need Code → No Phone? → Use Backup Code → Success
```

### Disable Flow
```
Settings → Security → Disable 2FA → Enter Password → Confirm
```

## Key Files

| File | Purpose |
|------|---------|
| `User.js` | User model with 2FA fields |
| `twoFactor.js` | 2FA endpoints |
| `auth.js` | Login with TOTP check |
| `api.js` | Frontend API methods |
| `LoginPage.jsx` | Login UI with 2FA |
| `TwoFactorSetup.jsx` | Setup wizard component |
| `UserSettings.jsx` | Settings page |

## Authenticator Apps to Test

- Google Authenticator
- Microsoft Authenticator
- Authy
- 1Password
- LastPass

## URLs

```
Login:     http://localhost:3000/login
Settings:  http://localhost:3000/settings
API Base:  http://localhost:5000/api
```

## Code Examples

### Enable 2FA
```javascript
// Step 1: Get QR Code
const setup = await ApiService.setup2FA()
// Shows QR code to user
// User scans with authenticator app
// User enters code from app

// Step 2: Verify and Enable
const result = await ApiService.verify2FA(
  "123456",                    // Code from authenticator
  setup.secret,               // Secret from step 1
  setup.backupCodes           // Backup codes from step 1
)
```

### Login with 2FA
```javascript
// Step 1: Initial login
const response = await login("user@example.com", "password")

// Step 2: If 2FA required
if (response.requires2FA) {
  // Show TOTP input field
  // Get code from authenticator: "654321"
  
  const success = await login(
    "user@example.com",
    "password",
    "654321"  // TOTP code
  )
}
```

### Check Status
```javascript
const status = await ApiService.get2FAStatus()
console.log(`2FA Enabled: ${status.enabled}`)
console.log(`Backup Codes Left: ${status.backupCodesRemaining}`)
```

## Deployment Checklist

- [ ] Backend running on port 5000
- [ ] Frontend can reach backend API
- [ ] HTTPS enabled (for production)
- [ ] MongoDB connection working
- [ ] JWT_SECRET set in .env
- [ ] Node.js 16+ installed
- [ ] All npm dependencies installed
- [ ] Database indexes created
- [ ] Test user can enable 2FA
- [ ] Test user can login with 2FA
- [ ] Backup codes work
- [ ] Rate limiting works

## Common Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 400 | Bad request (invalid code) |
| 401 | Unauthorized (need token) |
| 403 | Forbidden (wrong password) |
| 404 | Not found (endpoint) |
| 429 | Rate limited |
| 500 | Server error |

---

**Print this card and keep at your desk during development!**

