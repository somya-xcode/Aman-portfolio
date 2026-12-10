import express from 'express';
import compression from 'compression';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { production } from './config/settings.js';
import { fail, errors } from './middleware/http.js';
import { contentRouter } from './routes/content.js';
import { contactRouter } from './routes/contact.js';
import { siteRouter } from './routes/site.js';

export const app = express();
app.disable('x-powered-by');
app.use(compression());
app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS || 0));
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        'img-src': ["'self'", 'data:', 'https:'],
        'font-src': ["'self'"],
        'upgrade-insecure-requests': production ? [] : null,
      },
    },
    strictTransportSecurity: production ? undefined : false,
  })
);
app.use('/api', express.json({ limit: '64kb' }));
app.get('/api/health', (_req, res) =>
  mongoose.connection.readyState === 1
    ? res.json({ data: { status: 'ready', database: 'connected' } })
    : fail(res, 503, 'Database unavailable.')
);
app.use(
  '/api',
  (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  },
  contentRouter,
  contactRouter,
  (_req, res) => fail(res, 404, 'API route not found.')
);
app.use(siteRouter, errors);
