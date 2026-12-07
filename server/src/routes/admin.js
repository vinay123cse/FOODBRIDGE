import { Router } from 'express';
import mongoose from 'mongoose';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { validate } from '../middleware/validate.js';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  listQuerySchema,
  rejectSchema,
  assignSchema,
  bulkSchema,
  createUserSchema,
} from '../validators/schemas.js';
import { Donation } from '../models/Donation.js';
import { User } from '../models/User.js';
import { paginate, escapeRegex } from '../utils/paginate.js';
import { transition, assertAssignableAgent } from '../services/donationService.js';

const router = Router();
router.use(authenticate, authorize('admin'));

const buildFilter = ({ status, q }) => {
  const filter = {};
  if (status) filter.status = status;
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ foodType: rx }, { code: rx }, { 'address.city': rx }];
  }
  return filter;
};

router.get(
  '/stats',
  asyncHandler(async (_req, res) => {
    const since = new Date(Date.now() - 30 * 24 * 3600 * 1000);
    const [byStatus, overTime, topDonors, workload, donors, agents] = await Promise.all([
      Donation.aggregate([{ $group: { _id: '$status', count: { $sum: 1 }, servings: { $sum: '$servings' } } }]),
      Donation.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, donations: { $sum: 1 }, servings: { $sum: '$servings' } } },
        { $sort: { _id: 1 } },
      ]),
      Donation.aggregate([
        { $group: { _id: '$donor', donations: { $sum: 1 }, servings: { $sum: '$servings' } } },
        { $sort: { servings: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'donor' } },
        { $unwind: '$donor' },
        { $project: { donations: 1, servings: 1, name: '$donor.name', city: '$donor.city' } },
      ]),
      Donation.aggregate([
        { $match: { status: 'assigned', agent: { $exists: true } } },
        { $group: { _id: '$agent', open: { $sum: 1 } } },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'agent' } },
        { $unwind: '$agent' },
        { $project: { open: 1, name: '$agent.name' } },
        { $sort: { open: -1 } },
      ]),
      User.countDocuments({ role: 'donor' }),
      User.countDocuments({ role: 'agent' }),
    ]);
    const by = Object.fromEntries(byStatus.map((s) => [s._id, s]));
    res.json({
      success: true,
      kpis: {
        totalDonations: byStatus.reduce((a, s) => a + s.count, 0),
        pending: by.pending?.count || 0,
        collected: by.collected?.count || 0,
        mealsSaved: by.collected?.servings || 0,
        donors,
        agents,
      },
      statusBreakdown: byStatus.map((s) => ({ status: s._id, count: s.count })),
      overTime: overTime.map((d) => ({ date: d._id, donations: d.donations, servings: d.servings })),
      topDonors,
      workload,
    });
  }),
);

router.get(
  '/donations',
  validate(listQuerySchema, 'query'),
  asyncHandler(async (req, res) => {
    const { page, limit } = req.query;
    const result = await paginate(
      Donation.find(buildFilter(req.query))
        .sort({ createdAt: -1 })
        .select('-history')
        .populate('donor', 'name email phone')
        .populate('agent', 'name'),
      { page, limit },
    );
    res.json({ success: true, ...result });
  }),
);

router.get(
  '/donations/export.csv',
  asyncHandler(async (req, res) => {
    const rows = await Donation.find(buildFilter({ status: req.query.status })).sort({ createdAt: -1 }).limit(5000)
      .populate('donor', 'name email').populate('agent', 'name');
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`; // neutralise CSV formula injection
    const header = ['Code', 'Status', 'Food', 'Servings', 'Diet', 'Donor', 'Donor email', 'Agent', 'City', 'Created'];
    const lines = rows.map((d) =>
      [d.code, d.status, d.foodType, d.servings, d.diet, d.donor?.name, d.donor?.email, d.agent?.name, d.address.city, d.createdAt.toISOString()]
        .map(esc).join(','),
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="donations.csv"');
    res.send([header.join(','), ...lines].join('\n'));
  }),
);

router.post(
  '/donations/:id/accept',
  asyncHandler(async (req, res) => {
    const donation = await transition(req.params.id, 'accepted', req.user, { note: 'Accepted by admin' });
    res.json({ success: true, donation });
  }),
);

router.post(
  '/donations/:id/reject',
  validate(rejectSchema),
  asyncHandler(async (req, res) => {
    const donation = await transition(req.params.id, 'rejected', req.user, {
      note: req.body.reason,
      set: { rejectionReason: req.body.reason },
    });
    res.json({ success: true, donation });
  }),
);

router.post(
  '/donations/:id/assign',
  validate(assignSchema),
  asyncHandler(async (req, res) => {
    const agent = await assertAssignableAgent(req.body.agentId);
    const donation = await transition(req.params.id, 'assigned', req.user, {
      note: `Assigned to ${agent.name}`,
      set: { agent: agent._id },
    });
    res.json({ success: true, donation });
  }),
);

// Bulk accept/reject. Each item is processed independently so one failure does not block the rest.
router.post(
  '/donations/bulk',
  validate(bulkSchema),
  asyncHandler(async (req, res) => {
    const { ids, action, reason } = req.body;
    if (action === 'reject' && !reason) throw new ApiError(400, 'A reason is required to reject');
    const results = await Promise.allSettled(
      ids.map((id) =>
        action === 'accept'
          ? transition(id, 'accepted', req.user, { note: 'Accepted by admin (bulk)' })
          : transition(id, 'rejected', req.user, { note: reason, set: { rejectionReason: reason } }),
      ),
    );
    res.json({
      success: true,
      succeeded: results.filter((r) => r.status === 'fulfilled').length,
      failed: results.filter((r) => r.status === 'rejected').length,
    });
  }),
);

router.get(
  '/agents',
  asyncHandler(async (_req, res) => {
    const [agents, load] = await Promise.all([
      User.find({ role: 'agent' }).sort({ name: 1 }),
      Donation.aggregate([
        { $match: { agent: { $exists: true } } },
        { $group: { _id: '$agent', open: { $sum: { $cond: [{ $eq: ['$status', 'assigned'] }, 1, 0] } }, done: { $sum: { $cond: [{ $eq: ['$status', 'collected'] }, 1, 0] } } } },
      ]),
    ]);
    const map = new Map(load.map((l) => [String(l._id), l]));
    res.json({
      success: true,
      agents: agents.map((a) => ({ ...a.toJSON(), openPickups: map.get(String(a._id))?.open || 0, collected: map.get(String(a._id))?.done || 0 })),
    });
  }),
);

router.get(
  '/donors',
  asyncHandler(async (_req, res) => {
    const [donors, counts] = await Promise.all([
      User.find({ role: 'donor' }).sort({ createdAt: -1 }),
      Donation.aggregate([{ $group: { _id: '$donor', donations: { $sum: 1 }, servings: { $sum: '$servings' } } }]),
    ]);
    const map = new Map(counts.map((c) => [String(c._id), c]));
    res.json({
      success: true,
      donors: donors.map((d) => ({ ...d.toJSON(), donations: map.get(String(d._id))?.donations || 0, servings: map.get(String(d._id))?.servings || 0 })),
    });
  }),
);

router.post(
  '/users',
  validate(createUserSchema),
  asyncHandler(async (req, res) => {
    const user = await User.create(req.body);
    res.status(201).json({ success: true, user });
  }),
);

router.patch(
  '/users/:id/active',
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid id');
    if (req.params.id === String(req.user._id)) throw new ApiError(400, 'You cannot deactivate yourself');
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: Boolean(req.body.isActive) }, { new: true });
    if (!user) throw new ApiError(404, 'User not found');
    res.json({ success: true, user });
  }),
);

export default router;
