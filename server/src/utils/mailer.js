import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from './logger.js';

const transport = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    })
  : nodemailer.createTransport({ jsonTransport: true });

/** Fire-and-forget: a mail failure must never break a request. */
export function sendMail({ to, subject, html }) {
  transport
    .sendMail({ from: env.MAIL_FROM, to, subject, html })
    .then((info) => {
      if (!env.SMTP_HOST) logger.info({ to, subject }, 'email (dev transport, not delivered)');
      else logger.info({ id: info.messageId }, 'email sent');
    })
    .catch((err) => logger.error({ err }, 'email failed'));
}

export const emailTemplate = (title, body, link) => `
<div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:auto;padding:24px;border:1px solid #e7e8e3;border-radius:14px">
  <h2 style="margin:0 0 8px;color:#0b0f0d">${title}</h2>
  <p style="color:#444;line-height:1.5">${body}</p>
  ${link ? `<p><a href="${env.CLIENT_URL}${link}" style="background:#19e58b;color:#04210f;padding:10px 16px;border-radius:999px;text-decoration:none;font-weight:600">View details</a></p>` : ''}
  <p style="color:#999;font-size:12px">FoodBridge - Surplus food. Zero waste. Same day.</p>
</div>`;
