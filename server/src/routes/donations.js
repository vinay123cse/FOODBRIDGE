import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { validate } from '../middleware/validate.js';
import { sanitize } from '../middleware/sanitize.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { imageUpload, saveImage } from '../utils/upload.js';
import { donationCreateSchema, listQuerySchema } from '../validators/schemas.js';
import { Donation } from '../models/Donation.js';
import { paginate, escapeRegex } from '../utils/paginate.js';
import { transition } from '../services/donationService.js';
import { notifyAdmins } from '../services/notificationService.js';

const router = Router();
router.use(authenticate);

router.post(
  '/',
  authorize('donor'),
  imageUpload.single('photo'),
  sanitize, // multipart fields are parsed by multer, after the global sanitizer ran
  validate(donationCreateSchema),
  asyncHandler(async (req, res) => {
    const b = req.body;
    const photo = await saveImage(req.file, 'foodbridge/donations');
    const donation = await Donation.create({
      donor: req.user._id,
      foodType: b.foodType,
      servings: b.servings,
      diet: b.diet,
      packaging: b.packaging,
      preparedAt: b.preparedAt,
      expiryAt: b.expiryAt,
      photo,
      address: { line: b.addressLine, city: b.city, lat: b.lat, lng: b.lng },
      pickupWindow: { from: b.pickupFrom, to: b.pickupTo },
      notes: b.notes,
      history: [{ status: 'pending', actor: req.user._id, actorName: req.user.name, actorRole: 'donor', note: 'Donation created' }],
    });
    await notifyAdmins({
      title: 'New donation request',
      message: `${req.user.name} offered ${donation.servings} servings of ${donation.foodType}.`,
      link: '/admin/requests',
    });
    res.status(201).json({ success: true, donation });
  }),
);

// Donor's own stats (dashboard)
router.get(
  '/mine/stats',
  authorize('donor'),
  asyncHandler(async (req, res) => {
    const rows = await Donation.aggregate([
      { $match: { donor: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 }, servings: { $sum: '$servings' } } },
    ]);
    const by = Object.fromEntries(rows.map((r) => [r._id, r]));
    const total = rows.reduce((a, r) => a + r.count, 0);
    res.json({
      success: true,
      stats: {
        total,
        pending: by.pending?.count || 0,
        accepted: (by.accepted?.count || 0) + (by.assigned?.count || 0),
        collected: by.collected?.count || 0,
        mealsDelivered: by.collected?.servings || 0,
      },
    });
  }),
);

// Donor: only their own donations (server-side scoping, never trusts a client-supplied donor id)
router.get(
  '/mine',
  authorize('donor'),
  validate(listQuerySchema, 'query'),
  asyncHandler(async (req, res) => {
    const { status, q, page, limit } = req.query;
    const filter = { donor: req.user._id };
    if (status) filter.status = status;
    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ foodType: rx }, { code: rx }, { 'address.city': rx }];
    }
    const result = await paginate(
      Donation.find(filter).sort({ createdAt: -1 }).select('-history').populate('agent', 'name phone'),
      { page, limit },
    );
    res.json({ success: true, ...result });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const donation = await Donation.findById(req.params.id)
      .populate('donor', 'name email phone')
      .populate('agent', 'name email phone');
    if (!donation) throw new ApiError(404, 'Donation not found');
    const { role, _id } = req.user;
    const isOwner = donation.donor._id.equals(_id);
    const isAssignedAgent = donation.agent && donation.agent._id.equals(_id);
    if (role !== 'admin' && !isOwner && !isAssignedAgent) throw new ApiError(404, 'Donation not found'); // 404, not 403: don't leak existence
    res.json({ success: true, donation });
  }),
);

router.post(
  '/:id/cancel',
  authorize('donor'),
  asyncHandler(async (req, res) => {
    const donation = await Donation.findOne({ _id: req.params.id, donor: req.user._id });
    if (!donation) throw new ApiError(404, 'Donation not found');
    if (donation.status !== 'pending') throw new ApiError(409, 'Only pending donations can be cancelled');
    const updated = await transition(donation._id, 'cancelled', req.user, { note: 'Cancelled by donor' });
    res.json({ success: true, donation: updated });
  }),
);

export default router;
