import { Router } from 'express';
import { createHash } from 'node:crypto';
import { validateInquiry } from '@aman/content/inquiry';
import { ContactMessage } from '../models/index.js';
import { fail, jsonOnly, limiter } from '../middleware/http.js';
import { previewMail, wakeMail } from '../services/notifications.js';

export const contactRouter = Router();
const uuid = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
const receipt = { data: { received: true, delivery: previewMail ? 'preview' : 'queued' } };
contactRouter.post(
  '/contact',
  limiter(12, 'Too many inquiries. Please try again in 15 minutes.'),
  jsonOnly,
  async (req, res) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body))
      return fail(res, 400, 'Expected an inquiry object.');
    if (req.body.websiteConfirm) return res.status(202).json(receipt);
    const requestId = req.get('idempotency-key') || '';
    if (!uuid.test(requestId)) return fail(res, 400, 'Provide a UUID v4 Idempotency-Key header.');
    const { value, errors } = validateInquiry(req.body);
    if (Object.keys(errors).length) return fail(res, 422, 'Check the highlighted answers.', errors);
    const fingerprint = createHash('sha256')
      .update(JSON.stringify({ ...value, phone: value.phone.replace(/\D/g, '') }))
      .digest('hex');
    try {
      await ContactMessage.create({ ...value, requestId, fingerprint });
    } catch (error) {
      if (error.code !== 11000) throw error;
      const prior = await ContactMessage.findOne({ requestId }, 'fingerprint').lean();
      if (prior && prior.fingerprint !== fingerprint)
        return fail(
          res,
          409,
          'The previous inquiry was received. Submit again to send the revised brief.'
        );
      return res.status(200).json(receipt);
    }
    wakeMail();
    return res.status(201).json(receipt);
  }
);
