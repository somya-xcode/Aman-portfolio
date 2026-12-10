import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { config } from 'dotenv';

export const root = fileURLToPath(new URL('../../', import.meta.url));
config({ path: path.join(root, '.env'), quiet: true });
export const production = process.env.NODE_ENV === 'production';
export const port = Number(process.env.PORT || 4000);
export const host = process.env.HOST || (production ? '0.0.0.0' : '127.0.0.1');
export const localDir = path.join(root, '.local');
export const origin = new URL(
  process.env.SITE_URL || `http://localhost:${production ? port : 5173}`
).origin;

export function checkSettings() {
  if (production) {
    for (const name of ['SITE_URL', 'MONGODB_URI', 'SMTP_HOST', 'EMAIL_FROM', 'AMAN_EMAIL']) {
      if (!process.env[name]) throw new Error(`Set ${name} before starting in production.`);
    }
    if (!origin.startsWith('https://')) throw new Error('SITE_URL must use HTTPS in production.');
  }
  if (process.env.ADMIN_TOKEN && process.env.ADMIN_TOKEN.length < 32)
    throw new Error('ADMIN_TOKEN must be at least 32 characters.');
  if (!!process.env.SMTP_USER !== !!process.env.SMTP_PASS)
    throw new Error('Set both SMTP_USER and SMTP_PASS, or neither for an authorized relay.');
  if (process.env.SMTP_HOST && (!process.env.EMAIL_FROM || !process.env.AMAN_EMAIL))
    throw new Error('Set EMAIL_FROM and AMAN_EMAIL for SMTP delivery.');
}
