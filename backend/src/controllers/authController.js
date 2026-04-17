import bcrypt from 'bcrypt';
import { get, run } from '../config/db.js';
import { logInfo, logWarn } from '../utils/logger.js';

function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) {
        reject(err);
        return;
      }
      resolve();
    });
  });
}

export async function register(req, res, next) {
  const { username, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 12);

    await run('INSERT INTO users (username, password) VALUES (?, ?)', [
      username,
      hashedPassword,
    ]);

    logInfo('User registered', { username, ip: req.ip });

    return res.status(201).json({ message: 'Registration successful' });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT') {
      return res.status(409).json({ error: 'Username already exists' });
    }
    return next(err);
  }
}

export async function login(req, res, next) {
  const { username, password } = req.body;

  try {
    const user = await get('SELECT id, username, password FROM users WHERE username = ?', [
      username,
    ]);

    if (!user) {
      logWarn('Failed login attempt: unknown user', { username, ip: req.ip });
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const matches = await bcrypt.compare(password, user.password);
    if (!matches) {
      logWarn('Failed login attempt: bad password', { username, ip: req.ip });
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    await regenerateSession(req);
    req.session.userId = user.id;
    req.session.username = user.username;

    logInfo('User login successful', { username, ip: req.ip });

    return res.status(200).json({ message: 'Login successful', username: user.username });
  } catch (err) {
    return next(err);
  }
}

export function logout(req, res, next) {
  const username = req.session?.username;

  req.session.destroy((err) => {
    if (err) {
      next(err);
      return;
    }

    res.clearCookie('connect.sid');
    logInfo('User logged out', { username, ip: req.ip });
    res.status(200).json({ message: 'Logout successful' });
  });
}

export function me(req, res) {
  if (!req.session?.userId) {
    return res.status(200).json({ authenticated: false });
  }

  return res.status(200).json({
    authenticated: true,
    username: req.session.username,
  });
}
