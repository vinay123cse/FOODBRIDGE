import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { imageUpload, saveImage } from '../utils/upload.js';
import { profileSchema } from '../validators/schemas.js';
import { Notification } from '../models/Notification.js';
import { Donation } from '../models/Donation.js';
import { User } from '../models/User.js';

export const notificationRouter = Router();
notificationRouter.use(authenticate);

notificationRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const [items, unread] = await Promise.all([
      Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30),
      Notification.countDocuments({ user: req.user._id, read: false }),
    ]);
    res.json({ success: true, items, unread });
  }),
);

notificationRouter.post(
  '/read-all',
  asyncHandler(async (req, res) => {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    res.json({ success: true });
  }),
);

notificationRouter.post(
  '/:id/read',
  asyncHandler(async (req, res) => {
    await Notification.updateOne({ _id: req.params.id, user: req.user._id }, { read: true });
    res.json({ success: true });
  }),
);

export const profileRouter = Router();
profileRouter.use(authenticate);

profileRouter.patch(
  '/',
  validate(profileSchema),
  asyncHandler(async (req, res) => {
    Object.assign(req.user, req.body);
    await req.user.save();
    res.json({ success: true, user: req.user });
  }),
);

profileRouter.post(
  '/avatar',
  imageUpload.single('avatar'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new ApiError(400, 'Please choose an image');
    req.user.avatar = await saveImage(req.file, 'foodbridge/avatars');
    await req.user.save();
    res.json({ success: true, user: req.user });
  }),
);

export const publicRouter = Router();
publicRouter.get(
  '/impact',
  asyncHandler(async (_req, res) => {
    const [meals, donors, agents, cities] = await Promise.all([
      Donation.aggregate([{ $match: { status: 'collected' } }, { $group: { _id: null, n: { $sum: '$servings' } } }]),
      User.countDocuments({ role: 'donor' }),
      User.countDocuments({ role: 'agent' }),
      Donation.distinct('address.city'),
    ]);
    res.json({ success: true, mealsSaved: meals[0]?.n || 0, donors, agents, cities: cities.length });
  }),
);
