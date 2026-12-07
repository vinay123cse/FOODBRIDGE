import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { sendMail, emailTemplate } from '../utils/mailer.js';

/** In-app notification + optional email. */
export async function notify(userId, { title, message, link, email = true }) {
  await Notification.create({ user: userId, title, message, link });
  if (email) {
    const user = await User.findById(userId).select('email');
    if (user) sendMail({ to: user.email, subject: title, html: emailTemplate(title, message, link) });
  }
}

export async function notifyAdmins(payload) {
  const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
  await Promise.all(admins.map((a) => notify(a._id, { ...payload, email: false })));
}
