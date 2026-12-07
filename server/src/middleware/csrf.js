import crypto from 'node:crypto';
import { ApiError } from '../utils/ApiError.js';
import { csrfCookieOptions } from '../utils/tokens.js';

const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Double-submit CSRF protection. The token lives in an httpOnly cookie AND is returned in the
 * JSON body of GET /api/auth/csrf; the client keeps it in memory and echoes it in X-CSRF-Token.
 * (Returning it in the body keeps this working when the SPA and API are on different domains.)
 */
export function csrfProtect(req, _res, next) {
  if (SAFE.has(req.method)) return next();
  const cookie = req.cookies?.csrf_token;
  const header = req.get('x-csrf-token');
  if (!cookie || !header || cookie.length !== header.length) return next(new ApiError(403, 'Invalid CSRF token'));
  if (!crypto.timingSafeEqual(Buffer.from(cookie), Buffer.from(header))) return next(new ApiError(403, 'Invalid CSRF token'));
  next();
}

export function csrfTokenHandler(req, res) {
  const token = req.cookies?.csrf_token || crypto.randomBytes(24).toString('hex');
  res.cookie('csrf_token', token, csrfCookieOptions);
  res.json({ csrfToken: token });
}
