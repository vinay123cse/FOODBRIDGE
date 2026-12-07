import mongoose from 'mongoose';
import crypto from 'node:crypto';

export const STATUSES = ['pending', 'accepted', 'rejected', 'assigned', 'collected', 'cancelled'];
const { ObjectId } = mongoose.Schema.Types;

const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    at: { type: Date, default: Date.now },
    actor: { type: ObjectId, ref: 'User' },
    actorName: String,
    actorRole: String,
    note: String,
  },
  { _id: false },
);

const donationSchema = new mongoose.Schema(
  {
    code: { type: String, unique: true, default: () => `FB-${crypto.randomBytes(4).toString('hex').toUpperCase()}` },
    donor: { type: ObjectId, ref: 'User', required: true },
    agent: { type: ObjectId, ref: 'User' },
    foodType: { type: String, required: true, trim: true, maxlength: 120 },
    servings: { type: Number, required: true, min: 1, max: 10000 },
    diet: { type: String, enum: ['veg', 'non-veg'], required: true },
    packaging: { type: String, trim: true, maxlength: 120 },
    preparedAt: Date,
    expiryAt: Date,
    photo: String,
    address: {
      line: { type: String, required: true, trim: true, maxlength: 300 },
      city: { type: String, required: true, trim: true, maxlength: 80 },
      lat: Number,
      lng: Number,
    },
    pickupWindow: { from: { type: Date, required: true }, to: { type: Date, required: true } },
    notes: { type: String, maxlength: 500 },
    status: { type: String, enum: STATUSES, default: 'pending' },
    rejectionReason: String,
    collectedAt: Date,
    proofPhoto: String,
    history: [historySchema],
  },
  { timestamps: true },
);

donationSchema.index({ donor: 1, createdAt: -1 });
donationSchema.index({ agent: 1, status: 1 });
donationSchema.index({ status: 1, createdAt: -1 });
donationSchema.index({ 'address.city': 1 });

export const Donation = mongoose.model('Donation', donationSchema);
