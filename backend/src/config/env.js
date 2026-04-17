import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

function requireSecret(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`${name} is required`);
  }
  return value;
}

function resolveEncryptionKey() {
  const keyHex = process.env.ENCRYPTION_KEY;

  if (!keyHex) {
    if (isProduction) {
      throw new Error('ENCRYPTION_KEY is required in production');
    }

    // Development fallback key to keep local setup simple.
    return crypto.createHash('sha256').update('dev-encryption-key').digest();
  }

  if (!/^[0-9a-fA-F]{64}$/.test(keyHex)) {
    throw new Error('ENCRYPTION_KEY must be 64 hex characters (32 bytes)');
  }

  return Buffer.from(keyHex, 'hex');
}

export const config = {
  port: Number.parseInt(process.env.PORT ?? '3001', 10),
  frontendOrigin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173',
  dbFile: process.env.DB_FILE ?? './data/secure-notes.db',
  sessionSecret: requireSecret('SESSION_SECRET', isProduction ? undefined : 'dev-session-secret'),
  encryptionKey: resolveEncryptionKey(),
  sessionCookieSecure: isProduction,
  isProduction,
};
