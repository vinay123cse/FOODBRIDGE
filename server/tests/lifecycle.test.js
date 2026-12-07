import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { startDb, stopDb, clearDb, loginAs, createDonation, donationPayload } from './helpers.js';

beforeAll(startDb);
afterAll(stopDb);
beforeEach(clearDb);

async function setup() {
  const donor = await loginAs('donor');
  const admin = await loginAs('admin');
  const agent = await loginAs('agent');
  const res = await createDonation(donor.c).expect(201);
  return { donor, admin, agent, id: res.body.donation._id };
}

describe('donation lifecycle', () => {
  it('validates input', async () => {
    const { c } = await loginAs('donor');
    expect((await createDonation(c, donationPayload({ servings: 0 }))).status).toBe(400);
    const badWindow = donationPayload({ pickupTo: new Date(Date.now() - 1000).toISOString() });
    expect((await createDonation(c, badWindow)).status).toBe(400);
  });

  it('walks pending -> accepted -> assigned -> collected and records history', async () => {
    const { donor, admin, agent, id } = await setup();

    await admin.c.post(`/api/admin/donations/${id}/accept`).expect(200);
    const assigned = await admin.c.post(`/api/admin/donations/${id}/assign`).send({ agentId: String(agent.user._id) });
    expect(assigned.status).toBe(200);
    expect(assigned.body.donation.status).toBe('assigned');

    const pickups = await agent.c.get('/api/agent/pickups');
    expect(pickups.body.pickups).toHaveLength(1);

    await agent.c.post(`/api/agent/donations/${id}/collect`).expect(200);

    const detail = await donor.c.get(`/api/donations/${id}`);
    const d = detail.body.donation;
    expect(d.status).toBe('collected');
    expect(d.history.map((h) => h.status)).toEqual(['pending', 'accepted', 'assigned', 'collected']);
    expect(d.history.every((h) => h.at && h.actorName)).toBe(true);

    const notes = await donor.c.get('/api/notifications');
    expect(notes.body.items.length).toBeGreaterThanOrEqual(3);
  });

  it('forbids illegal transitions', async () => {
    const { admin, agent, id } = await setup();
    // cannot assign before acceptance
    expect((await admin.c.post(`/api/admin/donations/${id}/assign`).send({ agentId: String(agent.user._id) })).status).toBe(409);
    await admin.c.post(`/api/admin/donations/${id}/accept`).expect(200);
    // cannot accept twice
    expect((await admin.c.post(`/api/admin/donations/${id}/accept`)).status).toBe(409);
    // cannot reject after acceptance
    expect((await admin.c.post(`/api/admin/donations/${id}/reject`).send({ reason: 'too late' })).status).toBe(409);
  });

  it('requires a reason to reject and stores it', async () => {
    const { admin, donor, id } = await setup();
    expect((await admin.c.post(`/api/admin/donations/${id}/reject`).send({})).status).toBe(400);
    await admin.c.post(`/api/admin/donations/${id}/reject`).send({ reason: 'Outside service area' }).expect(200);
    const d = (await donor.c.get(`/api/donations/${id}`)).body.donation;
    expect(d.status).toBe('rejected');
    expect(d.rejectionReason).toBe('Outside service area');
  });

  it('only the assigned agent can mark a pickup collected', async () => {
    const { admin, agent, id } = await setup();
    const other = await loginAs('agent');
    await admin.c.post(`/api/admin/donations/${id}/accept`).expect(200);
    await admin.c.post(`/api/admin/donations/${id}/assign`).send({ agentId: String(agent.user._id) }).expect(200);
    expect((await other.c.post(`/api/agent/donations/${id}/collect`)).status).toBe(404);
    expect((await agent.c.post(`/api/agent/donations/${id}/collect`)).status).toBe(200);
  });

  it('donor can cancel only while pending', async () => {
    const { donor, admin, id } = await setup();
    const second = (await createDonation(donor.c).expect(201)).body.donation._id;
    await donor.c.post(`/api/donations/${second}/cancel`).expect(200);
    await admin.c.post(`/api/admin/donations/${id}/accept`).expect(200);
    expect((await donor.c.post(`/api/donations/${id}/cancel`)).status).toBe(409);
  });

  it('bulk accept reports successes and failures separately', async () => {
    const { donor, admin, id } = await setup();
    const id2 = (await createDonation(donor.c).expect(201)).body.donation._id;
    await admin.c.post(`/api/admin/donations/${id2}/accept`).expect(200); // now not pending
    const res = await admin.c.post('/api/admin/donations/bulk').send({ ids: [id, id2], action: 'accept' });
    expect(res.body).toMatchObject({ succeeded: 1, failed: 1 });
  });

  it('exports CSV for admins', async () => {
    const { admin } = await setup();
    const res = await admin.c.get('/api/admin/donations/export.csv');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.text.split('\n')).toHaveLength(2);
  });
});
