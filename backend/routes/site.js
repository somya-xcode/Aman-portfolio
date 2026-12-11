import { Router, static as staticFiles } from 'express';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { rooms } from '@aman/content/portfolio';
import { metadata } from '@aman/content/metadata';
import { publicRecordFilter, resources } from '../models/index.js';
import { origin, root } from '../config/settings.js';

export const siteRouter = Router();
const dist = path.join(root, 'frontend/dist');
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
siteRouter.get('/robots.txt', (_req, res) =>
  res
    .type('text/plain')
    .send(
      `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\nSitemap: ${origin}/sitemap.xml\n`
    )
);
siteRouter.get('/sitemap.xml', async (_req, res) => {
  const projects = await resources.projects
    .find({ ...publicRecordFilter('projects'), placeholder: false }, 'slug')
    .lean();
  const paths = [
    '/',
    '/projects',
    '/my-story',
    '/contact',
    ...rooms.map((r) => `/${r.slug}`),
    ...projects.map((p) => `/projects/${p.slug}`),
  ];
  res
    .type('application/xml')
    .send(
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${escape(origin + p)}</loc></url>`).join('')}</urlset>`
    );
});
siteRouter.use(
  '/assets',
  staticFiles(path.join(dist, 'assets'), { immutable: true, maxAge: '1y', index: false })
);
siteRouter.use(
  staticFiles(dist, {
    index: false,
    redirect: false,
    maxAge: '1h',
    setHeaders: (res, file) => {
      if (file.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
    },
  })
);
siteRouter.get(/.*/, async (req, res) => {
  if (path.extname(req.path)) return res.status(404).type('text').send('Asset not found.');
  const projectSlug = /^\/projects\/([a-z0-9-]+)\/?$/.exec(req.path)?.[1];
  const project =
    projectSlug &&
    (await resources.projects
      .findOne({ ...publicRecordFilter('projects'), slug: projectSlug }, 'slug title summary placeholder')
      .lean());
  const info = metadata(req.path, project ? [project] : []);
  let html;
  try {
    html = await readFile(path.join(dist, 'index.html'), 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return res
      .status(503)
      .type('text')
      .send('Frontend not built. Run npm run build or open the Vite development server.');
  }
  const canonical = origin + (req.path.replace(/\/+$/, '') || '/').replace(/^\/home$/, '/');
  html = html.replace(/<title>.*?<\/title>/, () => `<title>${escape(info.title)}</title>`);
  for (const [key, value] of [
    ['description', info.description],
    ['og:title', info.title],
    ['og:description', info.description],
    ['og:image', `${origin}/media/social.jpg`],
  ]) {
    const tag = key.startsWith('og:') ? 'property' : 'name';
    html = html.replace(
      new RegExp(`<meta ${tag}="${key}"[^>]*>`),
      () => `<meta ${tag}="${key}" content="${escape(value)}" />`
    );
  }
  const heroPreload =
    canonical === `${origin}/`
      ? '<link rel="preload" as="image" href="/media/terminal-small.webp" media="(max-width:600px)" /><link rel="preload" as="image" href="/media/terminal.webp" media="(min-width:601px)" />'
      : '';
  html = html.replace(
    '</head>',
    () =>
      `${heroPreload}<link rel="canonical" href="${escape(canonical)}" /><meta property="og:url" content="${escape(canonical)}" />${info.noindex ? '<meta name="robots" content="noindex,follow" />' : ''}</head>`
  );
  res
    .status(info.notFound ? 404 : 200)
    .set('Cache-Control', 'no-cache')
    .type('html')
    .send(html);
});
