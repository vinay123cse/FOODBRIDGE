import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { validate } from '../middleware/validate.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { imageUpload, saveImage } from '../utils/upload.js';
import { listQuerySchema } from '../validators/schemas.js';
import { Donation } from '../models/Donation.js';
import { paginate } from '../utils/paginate.js';
import { transition } from '../services/donationService.js';

const router = Router();
router.use(authenticate, authorize('agent'));

router.get(
  '/pickups',
  asyncHandler(async (req, res) => {
    const pickups = await Donation.find({ agent: req.user._id, status: 'assigned' })
      .sort({ 'pickupWindow.from': 1 })
      .populate('donor', 'name phone');
    res.json({ success: true, pickups });
  }),
);

router.get(
  '/history',
  validate(listQuerySchema, 'query'),
  asyncHandler(async (req, res) => {
    const { page, limit } = req.query;
    const result = await paginate(
      Donation.find({ agent: req.user._id, status: 'collected' }).sort({ collectedAt: -1 }).select('-history').populate('donor', 'name'),
      { page, limit },
    );
    res.json({ success: true, ...result });
  }),
);

router.post(
  '/donations/:id/collect',
  imageUpload.single('proof'),
  asyncHandler(async (req, res) => {
    // ownership check: only the assigned agent may mark it collected
    const donation = await Donation.findOne({ _id: req.params.id, agent: req.user._id });
    if (!donation) throw new ApiError(404, 'Pickup not found');
    const proofPhoto = await saveImage(req.file, 'foodbridge/proof');
    const updated = await transition(donation._id, 'collected', req.user, {
      note: 'Collected by agent',
      set: { collectedAt: new Date(), ...(proofPhoto && { proofPhoto }) },
    });
    res.json({ success: true, donation: updated });
  }),
);

router.patch(
  '/availability',
  asyncHandler(async (req, res) => {
    req.user.available = Boolean(req.body.available);
    await req.user.save();
    res.json({ success: true, user: req.user });
  }),
);

export default router;
