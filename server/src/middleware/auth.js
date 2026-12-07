import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyAccess } from '../utils/tokens.js';
import { User } from '../models/User.js';

export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.access_token;
  if (!token) throw new ApiError(401, 'Authentication required');
  let payload;
  try {
    payload = verifyAccess(token);
  } catch {
    throw new ApiError(401, 'Session expired');
  }
  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) throw new ApiError(401, 'Account unavailable');
  req.user = user;
  next();
});

export const authorize =
  (...roles) =>
  (req, _res, next) =>
    roles.includes(req.user?.role) ? next() : next(new ApiError(403, 'You do not have access to this resource'));
