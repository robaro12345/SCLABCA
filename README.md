# Secure Notes Vault

A full-stack secure notes application with session authentication, encrypted note storage, CSRF protection, and input validation.

## Tech Stack

- Backend: Node.js, Express, SQLite
- Frontend: React + Vite + TypeScript
- Security: bcrypt, csurf, crypto (AES-256-GCM), helmet, express-validator

## Project Structure

- `backend/src/config`: environment and database setup
- `backend/src/controllers`: authentication and note business logic
- `backend/src/middleware`: auth guard, validation, and error handling
- `backend/src/routes`: API route modules
- `backend/src/utils`: logger and encryption helpers
- `frontend/src/pages`: Login, Register, Notes pages

## Security Features Implemented

1. Authentication
- Session-based login using `express-session`
- Session regeneration on successful login to reduce fixation risk

2. Password Security
- Password hashing using bcrypt with salt rounds
- No plain text password storage

3. Input Validation
- Username and password constraints during registration/login
- Note content length validation before insert

4. SQL Injection Prevention
- Parameterized SQLite queries only (`?` placeholders)
- No dynamic SQL string concatenation with user input

5. Data Encryption
- Notes encrypted with AES-256-GCM before storing in DB
- Notes decrypted only when fetched for authenticated owner

6. Authorization
- All note CRUD tied to `user_id` from current session
- Delete query enforces both `note id` and `user_id`

7. CSRF Protection
- `csurf` middleware enabled globally
- Frontend fetches CSRF token from `/api/security/csrf-token`
- All state-changing requests include `x-csrf-token`

8. Secure Error Handling
- Generic user-facing error responses
- Detailed server-side logging without sensitive values

9. Logging
- Logs registration, login success/failure, note create/delete
- No password logging

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npm start
```

Update `.env` with secure values:

- `SESSION_SECRET`: long random secret
- `ENCRYPTION_KEY`: 64 hex characters (32 bytes)

Example key generation:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Optional `.env` in frontend:

- `VITE_API_BASE_URL=http://localhost:3001`

## API Endpoints

- `GET /api/security/csrf-token`
- `GET /api/security/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/notes`
- `POST /api/notes`
- `DELETE /api/notes/:id`

## Notes

- `csurf` works as required by your lab context, but the package is archived upstream.
- For long-term production hardening, consider migrating to an actively maintained CSRF approach.
