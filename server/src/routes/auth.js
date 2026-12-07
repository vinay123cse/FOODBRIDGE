import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { csrfTokenHandler } from '../middleware/csrf.js';
import { registerSchema, loginSchema, changePasswordSchema } from '../validators/schemas.js';
import { User } from '../models/User.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { env } from '../config/env.js';
import {
  signAccess,
  newRefreshToken,
  hashToken,
  setAuthCookies,
  clearAuthCookies,
} from '../utils/tokens.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.NODE_ENV === 'test' ? 1000 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again in a few minutes.' },
});

async function startSession(req, res, user) {
  const refresh = newRefreshToken();
  await RefreshToken.create({
    user: user._id,
    tokenHash: hashToken(refresh),
    expiresAt: new Date(Date.now() + env.REFRESH_TTL_DAYS * 24 * 3600 * 1000),
    userAgent: req.get('user-agent')?.slice(0, 200),
  });
  setAuthCookies(res, signAccess(user), refresh);
}

router.get('/csrf', csrfTokenHandler);

router.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const user = await User.create(req.body); // role limited to donor|agent by schema
    await startSession(req, res, user);
    res.status(201).json({ success: true, user });
  }),
);

router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const user = await User.findOne({ email: req.body.email }).select('+password');
    // same message for unknown email / wrong password -> no account enumeration
    if (!user || !(await user.verifyPassword(req.body.password))) throw new ApiError(401, 'Invalid email or password');
    if (!user.isActive) throw new ApiError(403, 'This account has been deactivated');
    await startSession(req, res, user);
    res.json({ success: true, user });
  }),
);

// Rotating refresh: each token is single-use.
router.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const token = req.cookies?.refresh_token;
    if (!token) throw new ApiError(401, 'No session');
    const stored = await RefreshToken.findOneAndDelete({ tokenHash: hashToken(token) });
    if (!stored || stored.expiresAt < new Date()) {
      clearAuthCookies(res);
      throw new ApiError(401, 'Session expired');
    }
    const user = await User.findById(stored.user);
    if (!user || !user.isActive) throw new ApiError(401, 'Account unavailable');
    await startSession(req, res, user);
    res.json({ success: true, user });
  }),
);

router.post(
  '/logout',
  asyncHandler(async (req, res) => {
    const token = req.cookies?.refresh_token;
    if (token) await RefreshToken.deleteOne({ tokenHash: hashToken(token) });
    clearAuthCookies(res);
    res.json({ success: true });
  }),
);

router.get('/me', authenticate, (req, res) => res.json({ success: true, user: req.user }));

router.post(
  '/change-password',
  authenticate,
  validate(changePasswordSchema),
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.verifyPassword(req.body.currentPassword))) throw new ApiError(400, 'Current password is incorrect');
    user.password = req.body.newPassword;
    await user.save();
    await RefreshToken.deleteMany({ user: user._id }); // sign out other devices
    await startSession(req, res, user);
    res.json({ success: true });
  }),
);

export default router;
