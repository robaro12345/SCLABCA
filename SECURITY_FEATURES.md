# Security Features, Snippets, and Exact Locations

This document lists each security feature with:
- exact file locations with line numbers
- a real code snippet from the implementation

## 1. HTTP Security Headers (Helmet)

Locations:
- [backend/src/app.js](backend/src/app.js#L22) - Line 22

Snippet:
~~~js
app.use(helmet());
~~~

## 2. CORS Restriction for Trusted Frontend with Credentials

Locations:
- [backend/src/app.js](backend/src/app.js#L15) - Line 15
- [backend/src/config/env.js](backend/src/config/env.js#L37) - Line 37

Snippet:
~~~js
app.use(
  cors({
    origin: config.frontendOrigin,
    credentials: true,
  }),
);
~~~

## 3. Secure Session Cookie Settings

Locations:
- [backend/src/app.js](backend/src/app.js#L26) - Line 26
- [backend/src/app.js](backend/src/app.js#L31) - Line 31
- [backend/src/config/env.js](backend/src/config/env.js#L41) - Line 41

Snippet:
~~~js
session({
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.sessionCookieSecure,
    maxAge: 1000 * 60 * 60,
  },
})
~~~

## 4. CSRF Protection and Client Token Header

Locations:
- [backend/src/app.js](backend/src/app.js#L39) - Line 39
- [backend/src/routes/securityRoutes.js](backend/src/routes/securityRoutes.js#L5) - Line 5
- [backend/src/middleware/errorHandler.js](backend/src/middleware/errorHandler.js#L8) - Line 8
- [frontend/src/api.ts](frontend/src/api.ts#L46) - Line 46

Snippet:
~~~js
// backend
app.use(csrf());

router.get('/csrf-token', (req, res) => {
  res.status(200).json({ csrfToken: req.csrfToken() });
});

// frontend
headers: {
  'Content-Type': 'application/json',
  'x-csrf-token': csrfToken,
}
~~~

## 5. Authentication, Session Regeneration, and Route Guard

Locations:
- [backend/src/controllers/authController.js](backend/src/controllers/authController.js#L5) - Line 5
- [backend/src/controllers/authController.js](backend/src/controllers/authController.js#L58) - Line 58
- [backend/src/middleware/auth.js](backend/src/middleware/auth.js#L1) - Line 1
- [backend/src/routes/noteRoutes.js](backend/src/routes/noteRoutes.js#L9) - Line 9

Snippet:
~~~js
req.session.regenerate((err) => {
  if (err) {
    reject(err);
    return;
  }
  resolve();
});

if (!req.session?.userId) {
  return res.status(401).json({ error: 'Unauthorized' });
}
~~~

## 6. Password Hashing with bcrypt

Locations:
- [backend/src/controllers/authController.js](backend/src/controllers/authController.js#L21) - Line 21

Snippet:
~~~js
const hashedPassword = await bcrypt.hash(password, 12);
await run('INSERT INTO users (username, password) VALUES (?, ?)', [
  username,
  hashedPassword,
]);
~~~

## 7. Input Validation for Auth and Notes

Locations:
- [backend/src/routes/authRoutes.js](backend/src/routes/authRoutes.js#L8) - Line 8
- [backend/src/routes/authRoutes.js](backend/src/routes/authRoutes.js#L15) - Line 15
- [backend/src/routes/noteRoutes.js](backend/src/routes/noteRoutes.js#L15) - Line 15
- [backend/src/middleware/validation.js](backend/src/middleware/validation.js#L9) - Line 9

Snippet:
~~~js
const usernameRule = body('username')
  .trim()
  .isLength({ min: 3, max: 30 })
  .matches(/^[a-zA-Z0-9_]+$/);

const passwordRule = body('password')
  .isLength({ min: 8, max: 72 })
  .matches(/[A-Z]/)
  .matches(/[a-z]/)
  .matches(/[0-9]/);

body('content').trim().isLength({ min: 1, max: 2000 });
~~~

## 8. SQL Injection Resistance via Parameterized Queries

Locations:
- [backend/src/config/db.js](backend/src/config/db.js#L15) - Line 15
- [backend/src/controllers/authController.js](backend/src/controllers/authController.js#L43) - Line 43
- [backend/src/controllers/noteController.js](backend/src/controllers/noteController.js#L52) - Line 52

Snippet:
~~~js
db.run(sql, params, function runCallback(err) {
  if (err) {
    reject(err);
    return;
  }
  resolve({ id: this.lastID, changes: this.changes });
});

const user = await get('SELECT id, username, password FROM users WHERE username = ?', [
  username,
]);
~~~

## 9. Encryption at Rest for Notes (AES-256-GCM)

Locations:
- [backend/src/utils/crypto.js](backend/src/utils/crypto.js#L4) - Line 4
- [backend/src/utils/crypto.js](backend/src/utils/crypto.js#L8) - Line 8
- [backend/src/controllers/noteController.js](backend/src/controllers/noteController.js#L31) - Line 31
- [backend/src/controllers/noteController.js](backend/src/controllers/noteController.js#L14) - Line 14

Snippet:
~~~js
const ALGO = 'aes-256-gcm';
const cipher = crypto.createCipheriv(ALGO, config.encryptionKey, iv);

const encrypted = encryptText(content);
await run('INSERT INTO notes (user_id, content) VALUES (?, ?)', [
  req.session.userId,
  encrypted,
]);

return { id: row.id, content: decryptText(row.content) };
~~~

## 10. Ownership-Based Access Control for Notes

Locations:
- [backend/src/controllers/noteController.js](backend/src/controllers/noteController.js#L8) - Line 8
- [backend/src/controllers/noteController.js](backend/src/controllers/noteController.js#L52) - Line 52

Snippet:
~~~js
const rows = await all(
  'SELECT id, content FROM notes WHERE user_id = ? ORDER BY id DESC',
  [req.session.userId],
);

const result = await run('DELETE FROM notes WHERE id = ? AND user_id = ?', [
  noteId,
  req.session.userId,
]);
~~~

## 11. Error Hardening for CSRF and Internal Errors

Locations:
- [backend/src/middleware/errorHandler.js](backend/src/middleware/errorHandler.js#L8) - Line 8
- [backend/src/middleware/errorHandler.js](backend/src/middleware/errorHandler.js#L24) - Line 24

Snippet:
~~~js
if (err.code === 'EBADCSRFTOKEN') {
  return res.status(403).json({ error: 'Invalid CSRF token' });
}

return res.status(500).json({ error: 'Something went wrong. Please try again.' });
~~~

## 12. Security Event Logging

Locations:
- [backend/src/controllers/authController.js](backend/src/controllers/authController.js#L48) - Line 48
- [backend/src/controllers/authController.js](backend/src/controllers/authController.js#L54) - Line 54
- [backend/src/middleware/errorHandler.js](backend/src/middleware/errorHandler.js#L9) - Line 9
- [backend/src/controllers/noteController.js](backend/src/controllers/noteController.js#L37) - Line 37

Snippet:
~~~js
logWarn('Failed login attempt: unknown user', { username, ip: req.ip });
logWarn('Failed login attempt: bad password', { username, ip: req.ip });
logWarn('Blocked request due to invalid CSRF token', {
  path: req.path,
  method: req.method,
  ip: req.ip,
});
~~~

## 13. Database Integrity Constraints (Foreign Keys)

Locations:
- [backend/src/config/db.js](backend/src/config/db.js#L52) - Line 52
- [backend/src/config/db.js](backend/src/config/db.js#L67) - Line 67

Snippet:
~~~sql
PRAGMA foreign_keys = ON

FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
~~~

## Security Test Coverage

Locations:
- [backend/src/app.test.js](backend/src/app.test.js#L68) - Line 68
- [backend/src/app.test.js](backend/src/app.test.js#L77) - Line 77
- [backend/src/app.test.js](backend/src/app.test.js#L88) - Line 88
- [backend/src/app.test.js](backend/src/app.test.js#L96) - Line 96
- [backend/src/app.test.js](backend/src/app.test.js#L114) - Line 114

Current security tests include:
- Helmet headers are set
- CSRF token and session cookie are issued
- Unauthenticated notes access is denied
- Missing CSRF token is rejected
- Weak passwords are rejected by validation
