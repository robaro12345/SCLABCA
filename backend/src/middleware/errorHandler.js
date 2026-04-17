import { logError, logWarn } from '../utils/logger.js';

export function notFoundHandler(_req, res) {
  return res.status(404).json({ error: 'Not found' });
}

export function errorHandler(err, req, res, _next) {
  if (err.code === 'EBADCSRFTOKEN') {
    logWarn('Blocked request due to invalid CSRF token', {
      path: req.path,
      method: req.method,
      ip: req.ip,
    });

    return res.status(403).json({ error: 'Invalid CSRF token' });
  }

  logError('Unhandled server error', {
    path: req.path,
    method: req.method,
    message: err.message,
  });

  return res.status(500).json({ error: 'Something went wrong. Please try again.' });
}
