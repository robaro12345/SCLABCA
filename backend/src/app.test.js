import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

process.env.NODE_ENV = 'test';
process.env.DB_FILE = `./data/test-${Date.now()}-${Math.random().toString(16).slice(2)}.db`;

const [{ default: app }, { db, initDb }] = await Promise.all([
  import('./app.js'),
  import('./config/db.js'),
]);

let server;
let baseUrl;

async function getCsrfContext() {
  const response = await fetch(`${baseUrl}/api/security/csrf-token`);
  const csrfPayload = await response.json();
  const setCookie = response.headers.get('set-cookie') ?? '';
  const sessionMatch = setCookie.match(/connect\.sid=[^;]+/);

  return {
    csrfToken: csrfPayload.csrfToken,
    cookie: sessionMatch ? sessionMatch[0] : '',
  };
}

test.before(async () => {
  await initDb();

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((err) => {
        if (err) {
          reject(err);
          return;
        }
        resolve();
      });
    });
  }

  await new Promise((resolve, reject) => {
    db.close((err) => {
      if (err) {
        reject(err);
        return;
      }
      resolve();
    });
  });

  const dbPath = path.resolve(process.cwd(), process.env.DB_FILE);
  await fs.rm(dbPath, { force: true });
});

test('GET /api/security/health sets key Helmet security headers', async () => {
  const response = await fetch(`${baseUrl}/api/security/health`);

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('x-frame-options'), 'SAMEORIGIN');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('x-dns-prefetch-control'), 'off');
});

test('GET /api/security/csrf-token issues CSRF token and session cookie', async () => {
  const response = await fetch(`${baseUrl}/api/security/csrf-token`);
  const payload = await response.json();
  const setCookie = response.headers.get('set-cookie') ?? '';

  assert.equal(response.status, 200);
  assert.equal(typeof payload.csrfToken, 'string');
  assert.ok(payload.csrfToken.length > 10);
  assert.match(setCookie, /connect\.sid=/);
});

test('GET /api/notes without authentication returns 401', async () => {
  const response = await fetch(`${baseUrl}/api/notes`);
  const payload = await response.json();

  assert.equal(response.status, 401);
  assert.equal(payload.error, 'Unauthorized');
});

test('POST /api/auth/register blocks request with missing CSRF token', async () => {
  const { cookie } = await getCsrfContext();
  const username = `csrf_block_${Date.now()}`;

  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: cookie,
    },
    body: JSON.stringify({ username, password: 'Password123' }),
  });
  const payload = await response.json();

  assert.equal(response.status, 403);
  assert.equal(payload.error, 'Invalid CSRF token');
});

test('POST /api/auth/register rejects weak password via validation', async () => {
  const { csrfToken, cookie } = await getCsrfContext();
  const username = `weak_pwd_${Date.now()}`;

  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-csrf-token': csrfToken,
      Cookie: cookie,
    },
    body: JSON.stringify({ username, password: 'weakpass' }),
  });
  const payload = await response.json();

  assert.equal(response.status, 400);
  assert.equal(payload.error, 'Validation failed');
  assert.ok(payload.details.some((item) => item.field === 'password'));
});
