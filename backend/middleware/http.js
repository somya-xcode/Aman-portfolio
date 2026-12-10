import { createHash, timingSafeEqual } from 'node:crypto';
import { rateLimit } from 'express-rate-limit';

export const fail = (res, status, message, fields) =>
  res.status(status).json({ error: fields ? { message, fields } : { message } });
export const limiter = (limit, message) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => fail(res, 429, message),
  });
const digest = (value) => createHash('sha256').update(value).digest();
export function adminOnly(req, res, next) {
  const token = process.env.ADMIN_TOKEN;
  if (!token || !timingSafeEqual(digest(req.get('authorization') || ''), digest(`Bearer ${token}`)))
    return fail(res, 401, 'An administrator token is required.');
  next();
}
export function jsonOnly(req, res, next) {
  if (!req.is('application/json')) return fail(res, 415, 'Use application/json.');
  next();
}
export function errors(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') return fail(res, 400, 'Malformed JSON.');
  if (error.type === 'entity.too.large') return fail(res, 413, 'Request body is too large.');
  if (error.code === 11000) return fail(res, 409, 'That record already exists.');
  if (error.name === 'MongoServerSelectionError' || error.name === 'MongoNotConnectedError')
    return fail(res, 503, 'Database temporarily unavailable. Please retry.');
  console.error('Request failed:', error.name, error.code || '');
  return fail(res, 500, 'The request could not be completed.');
}
