import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env, isProd } from '../config/env.js';

export const signAccess = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, env.JWT_ACCESS_SECRET, {
    expiresIn: `${env.ACCESS_TTL_MIN}m`,
  });

export const verifyAccess = (token) => jwt.verify(token, env.JWT_ACCESS_SECRET);

// Refresh tokens are opaque random strings. Only an HMAC of the token is stored in MongoDB.
export const newRefreshToken = () => crypto.randomBytes(48).toString('hex');
export const hashToken = (t) => crypto.createHmac('sha256', env.JWT_REFRESH_SECRET).update(t).digest('hex');

const base = {
  httpOnly: true,
  secure: env.COOKIE_SECURE ? env.COOKIE_SECURE === 'true' : isProd || env.COOKIE_SAMESITE === 'none',
  sameSite: env.COOKIE_SAMESITE,
};

export function setAuthCookies(res, access, refresh) {
  res.cookie('access_token', access, { ...base, path: '/', maxAge: env.ACCESS_TTL_MIN * 60 * 1000 });
  res.cookie('refresh_token', refresh, {
    ...base,
    path: '/api/auth',
    maxAge: env.REFRESH_TTL_DAYS * 24 * 3600 * 1000,
  });
}

export function clearAuthCookies(res) {
  res.clearCookie('access_token', { ...base, path: '/' });
  res.clearCookie('refresh_token', { ...base, path: '/api/auth' });
  res.clearCookie('csrf_token', { ...base, path: '/' });
}

export const csrfCookieOptions = { ...base, path: '/', maxAge: env.REFRESH_TTL_DAYS * 24 * 3600 * 1000 };
