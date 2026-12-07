import { z } from 'zod';

const password = z
  .string()
  .min(8, 'At least 8 characters')
  .max(72)
  .regex(/[A-Za-z]/, 'Must include a letter')
  .regex(/\d/, 'Must include a number');

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email(),
  password,
  role: z.enum(['donor', 'agent']),
  phone: z.string().trim().max(20).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(72),
});

export const changePasswordSchema = z.object({ currentPassword: z.string().min(1), newPassword: password });

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(20).optional(),
  address: z.string().trim().max(300).optional(),
  city: z.string().trim().max(80).optional(),
});

// multipart form -> every field arrives as a string, so we coerce.
export const donationCreateSchema = z
  .object({
    foodType: z.string().trim().min(2).max(120),
    servings: z.coerce.number().int().min(1).max(10000),
    diet: z.enum(['veg', 'non-veg']),
    packaging: z.string().trim().max(120).optional(),
    preparedAt: z.coerce.date().optional(),
    expiryAt: z.coerce.date().optional(),
    addressLine: z.string().trim().min(3).max(300),
    city: z.string().trim().min(2).max(80),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
    pickupFrom: z.coerce.date(),
    pickupTo: z.coerce.date(),
    notes: z.string().trim().max(500).optional(),
  })
  .refine((d) => d.pickupTo > d.pickupFrom, { message: 'Pickup end must be after start', path: ['pickupTo'] })
  .refine((d) => !d.expiryAt || d.expiryAt > new Date(), { message: 'Food has already expired', path: ['expiryAt'] });

export const listQuerySchema = z.object({
  status: z.enum(['pending', 'accepted', 'rejected', 'assigned', 'collected', 'cancelled']).optional(),
  q: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const rejectSchema = z.object({ reason: z.string().trim().min(3, 'Please give a reason').max(300) });
export const assignSchema = z.object({ agentId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid agent id') });
export const bulkSchema = z.object({
  ids: z.array(z.string().regex(/^[a-f\d]{24}$/i)).min(1).max(100),
  action: z.enum(['accept', 'reject']),
  reason: z.string().trim().max(300).optional(),
});
export const createUserSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email(),
  password,
  role: z.enum(['admin', 'agent']),
  phone: z.string().trim().max(20).optional(),
});
