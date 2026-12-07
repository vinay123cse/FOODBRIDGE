import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import { User } from '../src/models/User.js';

let mongod;

export async function startDb() {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
}
export async function stopDb() {
  await mongoose.disconnect();
  await mongod.stop();
}
export const clearDb = () => Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));

/** A supertest agent that keeps cookies and sends the CSRF header automatically. */
export async function client() {
  const agent = request.agent(app);
  const { body } = await agent.get('/api/auth/csrf');
  const csrf = body.csrfToken;
  const wrap = (method) => (url) => agent[method](url).set('X-CSRF-Token', csrf);
  return { raw: agent, csrf, get: (u) => agent.get(u), post: wrap('post'), patch: wrap('patch'), put: wrap('put'), delete: wrap('delete') };
}

export async function createUser(role, overrides = {}) {
  const n = Math.random().toString(36).slice(2, 8);
  return User.create({ name: `${role} ${n}`, email: `${role}.${n}@test.dev`, password: 'Password1', role, ...overrides });
}

export async function loginAs(role, overrides = {}) {
  const user = await createUser(role, overrides);
  const c = await client();
  await c.post('/api/auth/login').send({ email: user.email, password: 'Password1' }).expect(200);
  return { c, user };
}

export const donationPayload = (extra = {}) => ({
  foodType: 'Veg biryani',
  servings: 25,
  diet: 'veg',
  addressLine: '12 MI Road',
  city: 'Jaipur',
  pickupFrom: new Date(Date.now() + 3600e3).toISOString(),
  pickupTo: new Date(Date.now() + 4 * 3600e3).toISOString(),
  ...extra,
});

// multipart helper (the create endpoint accepts a photo, so it is multipart/form-data)
export const createDonation = (c, payload = donationPayload()) => {
  const req = c.post('/api/donations');
  for (const [k, v] of Object.entries(payload)) req.field(k, String(v));
  return req;
};
