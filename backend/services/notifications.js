import nodemailer from 'nodemailer';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ContactMessage } from '../models/index.js';
import { localDir, production } from '../config/settings.js';

export const previewMail = !process.env.SMTP_HOST && !production;
let transport;
function mailer() {
  transport ||= nodemailer.createTransport(
    previewMail
      ? { streamTransport: true, buffer: true, newline: 'unix' }
      : {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: process.env.SMTP_SECURE === 'true',
          requireTLS: production || process.env.SMTP_LOCAL_PLAINTEXT !== 'true',
          auth: process.env.SMTP_USER
            ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
            : undefined,
          connectionTimeout: 12000,
          greetingTimeout: 12000,
          socketTimeout: 20000,
          disableFileAccess: true,
          disableUrlAccess: true,
        }
  );
  return transport;
}

export async function deliverOne() {
  const now = new Date(),
    leaseId = randomUUID();
  const message = await ContactMessage.findOneAndUpdate(
    {
      $or: [
        { 'notification.status': 'pending', 'notification.nextAttemptAt': { $lte: now } },
        { 'notification.status': 'sending', 'notification.leaseUntil': { $lte: now } },
      ],
    },
    {
      $set: {
        'notification.status': 'sending',
        'notification.leaseId': leaseId,
        'notification.leaseUntil': new Date(+now + 120000),
      },
      $inc: { 'notification.attempts': 1 },
    },
    { sort: { createdAt: 1 }, returnDocument: 'after' }
  ).lean();
  if (!message) return false;
  const owned = { _id: message._id, 'notification.leaseId': leaseId };
  const release = { 'notification.leaseUntil': 1, 'notification.leaseId': 1 };
  try {
    const text = [
      'New studio inquiry',
      `Name: ${message.name}`,
      `Email: ${message.email}`,
      `Phone: ${message.phone}`,
      `Company / website: ${message.company || 'Not supplied'}`,
      `Project: ${message.requirement}`,
      `Budget: ${message.budget}`,
      `Timeline: ${message.timeline}`,
      '',
      message.description,
      '',
      `Additional requirements: ${message.additional || 'None supplied'}`,
    ].join('\n');
    const sent = await mailer().sendMail({
      from: process.env.EMAIL_FROM || 'portfolio@local.invalid',
      to: process.env.AMAN_EMAIL || 'preview@local.invalid',
      replyTo: { address: message.email, name: message.name },
      subject: `Studio inquiry: ${message.requirement}`,
      text,
      messageId: `<inquiry.${message._id}@${new URL(process.env.SITE_URL || 'http://local.invalid').hostname}>`,
    });
    if (previewMail) {
      const dir = path.join(localDir, 'mail');
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, `${message._id}.eml`), sent.message, { mode: 0o600 });
    }
    await ContactMessage.updateOne(owned, {
      $set: {
        'notification.status': previewMail ? 'preview' : 'sent',
        'notification.completedAt': new Date(),
      },
      $unset: release,
    });
  } catch (error) {
    const delay = Math.min(3600000, 15000 * 2 ** Math.min(message.notification.attempts - 1, 8));
    await ContactMessage.updateOne(owned, {
      $set: {
        'notification.status': 'pending',
        'notification.nextAttemptAt': new Date(Date.now() + delay),
      },
      $unset: release,
    });
    console.error('Inquiry notification deferred:', error.code || error.name);
  }
  return true;
}
let draining = null,
  timer;
export function wakeMail() {
  if (!draining)
    draining = (async () => {
      for (let i = 0; i < 20; i++) if (!(await deliverOne())) break;
    })()
      .catch((err) => console.error('Mail queue unavailable:', err.name))
      .finally(() => {
        draining = null;
      });
  return draining;
}
export function startMailWorker() {
  timer = setInterval(wakeMail, 15000);
  timer.unref();
  wakeMail();
}
export async function stopMailWorker() {
  clearInterval(timer);
  await draining;
  transport?.close();
}
