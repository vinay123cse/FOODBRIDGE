import { env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Donation } from '../models/Donation.js';
import { Notification } from '../models/Notification.js';
import { RefreshToken } from '../models/RefreshToken.js';

const pw = env.SEED_PASSWORD;
await connectDB();
await Promise.all([User.deleteMany({}), Donation.deleteMany({}), Notification.deleteMany({}), RefreshToken.deleteMany({})]);

const admin = await User.create({ name: 'Asha Admin', email: 'admin@foodbridge.dev', password: pw, role: 'admin', city: 'Jaipur' });
const donors = await User.create([
  { name: 'Spice Route Kitchen', email: 'donor1@foodbridge.dev', password: pw, role: 'donor', city: 'Jaipur', phone: '9000000001' },
  { name: 'Rahul Sharma', email: 'donor2@foodbridge.dev', password: pw, role: 'donor', city: 'Jaipur', phone: '9000000002' },
  { name: 'Green Leaf Caterers', email: 'donor3@foodbridge.dev', password: pw, role: 'donor', city: 'Delhi', phone: '9000000003' },
]);
const agents = await User.create([
  { name: 'Vikram Singh', email: 'agent1@foodbridge.dev', password: pw, role: 'agent', city: 'Jaipur', phone: '9100000001' },
  { name: 'Neha Verma', email: 'agent2@foodbridge.dev', password: pw, role: 'agent', city: 'Jaipur', phone: '9100000002' },
  { name: 'Imran Khan', email: 'agent3@foodbridge.dev', password: pw, role: 'agent', city: 'Delhi', phone: '9100000003' },
]);

const hours = (h) => new Date(Date.now() + h * 3600 * 1000);
const ago = (d) => new Date(Date.now() - d * 24 * 3600 * 1000);
const foods = ['Dal & rice', 'Paneer curry', 'Veg biryani', 'Chapati & sabzi', 'Sandwich boxes', 'Khichdi', 'Chicken biryani', 'Fruit boxes'];
const plan = ['collected', 'collected', 'collected', 'collected', 'assigned', 'assigned', 'accepted', 'pending', 'pending', 'pending', 'rejected', 'cancelled', 'collected', 'pending'];

for (let i = 0; i < plan.length; i++) {
  const donor = donors[i % donors.length];
  const agent = agents[i % agents.length];
  const status = plan[i];
  const created = ago(Math.max(0, 20 - i * 1.5));
  const history = [{ status: 'pending', at: created, actor: donor._id, actorName: donor.name, actorRole: 'donor', note: 'Donation created' }];
  const step = (s, actor, note, mins) => history.push({ status: s, at: new Date(created.getTime() + mins * 60000), actor: actor._id, actorName: actor.name, actorRole: actor.role, note });
  const d = { donor: donor._id, foodType: foods[i % foods.length], servings: 20 + i * 7, diet: i % 4 === 3 ? 'non-veg' : 'veg', packaging: 'Sealed containers',
    address: { line: `${10 + i}, MI Road`, city: donor.city, lat: 26.9124 + i * 0.004, lng: 75.7873 + i * 0.003 },
    pickupWindow: { from: hours(2 + i), to: hours(5 + i) }, notes: 'Call on arrival', status, createdAt: created };
  if (['accepted', 'assigned', 'collected'].includes(status)) step('accepted', admin, 'Accepted by admin', 30);
  if (['assigned', 'collected'].includes(status)) { d.agent = agent._id; step('assigned', admin, `Assigned to ${agent.name}`, 45); }
  if (status === 'collected') { d.collectedAt = new Date(created.getTime() + 3 * 3600000); step('collected', agent, 'Collected by agent', 180); }
  if (status === 'rejected') { d.rejectionReason = 'Outside service area'; step('rejected', admin, 'Outside service area', 40); }
  if (status === 'cancelled') step('cancelled', donor, 'Cancelled by donor', 20);
  await Donation.create({ ...d, history });
}

console.log(`Seeded. Login with any of these (password: ${pw})`);
console.log(' admin  : admin@foodbridge.dev');
console.log(' donors : donor1..3@foodbridge.dev');
console.log(' agents : agent1..3@foodbridge.dev');
await disconnectDB();
