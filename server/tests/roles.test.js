import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { startDb, stopDb, clearDb, client, loginAs, createDonation } from './helpers.js';

beforeAll(startDb);
afterAll(stopDb);
beforeEach(clearDb);

describe('role guards', () => {
  it('requires authentication', async () => {
    const c = await client();
    expect((await c.get('/api/donations/mine')).status).toBe(401);
    expect((await c.get('/api/admin/stats')).status).toBe(401);
  });

  it('donors cannot reach admin or agent endpoints', async () => {
    const { c } = await loginAs('donor');
    expect((await c.get('/api/admin/stats')).status).toBe(403);
    expect((await c.get('/api/agent/pickups')).status).toBe(403);
  });

  it('agents cannot create donations or reach admin endpoints', async () => {
    const { c } = await loginAs('agent');
    expect((await createDonation(c)).status).toBe(403);
    expect((await c.get('/api/admin/donors')).status).toBe(403);
  });

  it('admins cannot create donations (donor-only)', async () => {
    const { c } = await loginAs('admin');
    expect((await createDonation(c)).status).toBe(403);
  });

  it('a donor only sees and opens their own donations', async () => {
    const a = await loginAs('donor');
    const b = await loginAs('donor');
    const created = await createDonation(a.c).expect(201);
    const id = created.body.donation._id;

    const mineA = await a.c.get('/api/donations/mine');
    expect(mineA.body.items).toHaveLength(1);
    const mineB = await b.c.get('/api/donations/mine');
    expect(mineB.body.items).toHaveLength(0);
    expect((await b.c.get(`/api/donations/${id}`)).status).toBe(404);
    expect((await a.c.get(`/api/donations/${id}`)).status).toBe(200);
  });
});
