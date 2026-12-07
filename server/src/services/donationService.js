import { Donation } from '../models/Donation.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { notify } from './notificationService.js';

/** The donation lifecycle: pending -> accepted | rejected -> assigned -> collected (+ donor cancel while pending). */
export const TRANSITIONS = {
  pending: ['accepted', 'rejected', 'cancelled'],
  accepted: ['assigned'],
  assigned: ['collected'],
  rejected: [],
  collected: [],
  cancelled: [],
};

const MESSAGES = {
  accepted: (d) => ['Donation accepted', `Your donation ${d.code} was accepted. An agent will be assigned shortly.`],
  rejected: (d) => ['Donation rejected', `Your donation ${d.code} was rejected. Reason: ${d.rejectionReason}`],
  assigned: (d) => ['Agent assigned', `An agent has been assigned to pick up ${d.code}.`],
  collected: (d) => ['Food collected', `Your donation ${d.code} has been collected. Thank you for making a difference!`],
};

/**
 * Atomically moves a donation to a new status. The update is conditional on the current status,
 * so two admins acting on the same donation cannot both succeed.
 */
export async function transition(id, to, actor, { note, set = {} } = {}) {
  const current = await Donation.findById(id);
  if (!current) throw new ApiError(404, 'Donation not found');
  if (!TRANSITIONS[current.status].includes(to)) {
    throw new ApiError(409, `A ${current.status} donation cannot become ${to}`);
  }

  const updated = await Donation.findOneAndUpdate(
    { _id: id, status: current.status },
    {
      $set: { status: to, ...set },
      $push: {
        history: { status: to, at: new Date(), actor: actor._id, actorName: actor.name, actorRole: actor.role, note },
      },
    },
    { new: true },
  );
  if (!updated) throw new ApiError(409, 'This donation was just updated by someone else. Please refresh.');

  const link = `/donor/donations/${updated._id}`;
  if (MESSAGES[to]) {
    const [title, message] = MESSAGES[to](updated);
    await notify(updated.donor, { title, message, link });
  }
  if (to === 'assigned') {
    await notify(updated.agent, {
      title: 'New pickup assigned',
      message: `Pickup ${updated.code} in ${updated.address.city} is assigned to you.`,
      link: '/agent',
    });
  }
  return updated;
}

export async function assertAssignableAgent(agentId) {
  const agent = await User.findOne({ _id: agentId, role: 'agent', isActive: true });
  if (!agent) throw new ApiError(404, 'Agent not found or inactive');
  return agent;
}
