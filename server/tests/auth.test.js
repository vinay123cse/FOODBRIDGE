import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { startDb, stopDb, clearDb, client, createUser, loginAs } from './helpers.js';

beforeAll(startDb);
afterAll(stopDb);
beforeEach(clearDb);

describe('CSRF', () => {
  it('rejects state-changing requests without a CSRF token', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'a@b.co', password: 'x' });
    expect(res.status).toBe(403);
  });
});

describe('auth', () => {
  it('registers a donor, sets httpOnly cookies and never returns the password', async () => {
    const c = await client();
    const res = await c.post('/api/auth/register').send({ name: 'Dee Donor', email: 'dee@test.dev', password: 'Password1', role: 'donor' });
    expect(res.status).toBe(201);
    expect(res.body.user.password).toBeUndefined();
    const cookies = res.headers['set-cookie'].join(';');
    expect(cookies).toMatch(/access_token=.*HttpOnly/i);
    expect(cookies).toMatch(/refresh_token=.*HttpOnly/i);
  });

  it('does not allow self-registering as admin', async () => {
    const c = await client();
    const res = await c.post('/api/auth/register').send({ name: 'Evil', email: 'evil@test.dev', password: 'Password1', role: 'admin' });
    expect(res.status).toBe(400);
  });

  it('rejects weak passwords and duplicate emails', async () => {
    const c = await client();
    const body = { name: 'Dee', email: 'dee@test.dev', password: 'Password1', role: 'donor' };
    expect((await c.post('/api/auth/register').send({ ...body, password: 'short' })).status).toBe(400);
    expect((await c.post('/api/auth/register').send(body)).status).toBe(201);
    expect((await c.post('/api/auth/register').send(body)).status).toBe(409);
  });

  it('logs in, returns /me, and gives the same error for unknown email and wrong password', async () => {
    const user = await createUser('donor');
    const c = await client();
    const bad1 = await c.post('/api/auth/login').send({ email: user.email, password: 'Wrong1234' });
    const bad2 = await c.post('/api/auth/login').send({ email: 'nobody@test.dev', password: 'Wrong1234' });
    expect(bad1.status).toBe(401);
    expect(bad1.body.message).toBe(bad2.body.message);
    await c.post('/api/auth/login').send({ email: user.email, password: 'Password1' }).expect(200);
    const me = await c.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(user.email);
  });

  it('blocks NoSQL operator injection in login', async () => {
    await createUser('donor', { email: 'victim@test.dev' });
    const c = await client();
    const res = await c.post('/api/auth/login').send({ email: { $ne: null }, password: { $ne: null } });
    expect(res.status).toBe(400);
  });

  it('rotates refresh tokens: an old refresh token cannot be reused', async () => {
    const user = await createUser('donor');
    const c = await client();
    const login = await c.post('/api/auth/login').send({ email: user.email, password: 'Password1' });
    const oldRefresh = login.headers['set-cookie'].find((x) => x.startsWith('refresh_token=')).split(';')[0];
    await c.post('/api/auth/refresh').expect(200); // agent cookie jar is rotated automatically
    const replay = await request(app).post('/api/auth/refresh').set('Cookie', [oldRefresh, `csrf_token=${c.csrf}`]).set('X-CSRF-Token', c.csrf);
    expect(replay.status).toBe(401);
  });

  it('logout invalidates the session', async () => {
    const { c } = await loginAs('donor');
    await c.post('/api/auth/logout').expect(200);
    expect((await c.get('/api/auth/me')).status).toBe(401);
  });

  it('changes password and requires the current one', async () => {
    const { c, user } = await loginAs('donor');
    expect((await c.post('/api/auth/change-password').send({ currentPassword: 'nope1234', newPassword: 'NewPass123' })).status).toBe(400);
    await c.post('/api/auth/change-password').send({ currentPassword: 'Password1', newPassword: 'NewPass123' }).expect(200);
    const fresh = await client();
    await fresh.post('/api/auth/login').send({ email: user.email, password: 'NewPass123' }).expect(200);
  });
});
