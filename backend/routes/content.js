import { Router } from 'express';
import { z } from 'zod';
import { experienceKinds, rooms, orderExperiences } from '@aman/content/portfolio';
import { resources, publicFields, publicRecordFilter, listRecords } from '../models/index.js';
import { adminOnly, fail, jsonOnly, limiter } from '../middleware/http.js';

const text = (max) => z.string().trim().max(max);
const optionalText = (max) => text(max).default('');
const list = (max) => z.array(text(max).min(1)).max(40).default([]);
const slug = z
  .string()
  .max(90)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const routeOrUrl = text(2000)
  .refine((s) => {
    if (!s) return true;
    if (/[\s\\\x00-\x1f]/.test(s)) return false;
    if (s.startsWith('/')) return !s.startsWith('//');
    try {
      const url = new URL(s);
      return url.protocol === 'https:' && !url.username && !url.password;
    } catch {
      return false;
    }
  }, 'Use a single-slash site path or an HTTPS URL.')
  .default('');
const yearOrMonth = z
  .string()
  .regex(/^(?:\d{4}(?:-(?:0[1-9]|1[0-2]))?)?$/, 'Use YYYY or YYYY-MM.')
  .default('');
const base = { slug, order: z.number().int().min(0).max(99999).default(0) };
const schemas = {
  projects: z.strictObject({
    ...base,
    title: text(120).min(1),
    category: z.enum(rooms.map((r) => r.slug)),
    summary: text(1000).min(1),
    technologies: list(60),
    image: routeOrUrl,
    imageAlt: optionalText(240),
    liveUrl: routeOrUrl,
    githubUrl: routeOrUrl,
    caseStudyUrl: routeOrUrl,
    placeholder: z.boolean().default(false),
    featured: z.boolean().default(false),
    caseStudy: z
      .array(
        z.strictObject({
          heading: text(150).min(1),
          body: text(5000).min(1),
          image: routeOrUrl,
          imageAlt: optionalText(240),
        })
      )
      .max(20)
      .default([]),
  }),
  skills: z.strictObject({
    ...base,
    name: text(100).min(1),
    level: z.number().min(0).max(100).nullable().default(null),
    status: optionalText(60),
    tools: list(60),
  }),
  experiences: z
    .strictObject({
      ...base,
      kind: z.enum(experienceKinds),
      role: optionalText(150),
      organization: optionalText(180),
      startDate: yearOrMonth,
      endDate: yearOrMonth,
      current: z.boolean().default(false),
      description: optionalText(3000),
      responsibilities: list(500),
      placeholder: z.boolean().default(false),
    })
    .refine(
      (e) => e.placeholder || !!(e.role && (e.startDate || e.endDate || e.kind === 'Achievements')),
      'A published entry needs a role and a date. Dates are optional for achievements.'
    )
    .refine(
      (e) => !e.endDate || !e.current || e.kind === 'Education',
      'Only current education can have an expected end date.'
    )
    .refine(
      (e) => !e.endDate || e.endDate >= e.startDate.slice(0, e.endDate.length),
      'The end date must not precede the start date.'
    ),
};
export const contentRouter = Router();
export async function getContent() {
  const [projects, skills, experiences] = await Promise.all(
    Object.keys(resources).map(listRecords)
  );
  return { projects, skills, experiences: orderExperiences(experiences) };
}
contentRouter.get('/content', async (_req, res) => res.json({ data: await getContent() }));
const writeLimit = limiter(90, 'Too many management requests. Try again later.');
contentRouter.post('/admin/session', writeLimit, adminOnly, (_req, res) =>
  res.json({ data: { authorized: true } })
);
for (const [name, model] of Object.entries(resources)) {
  const url = `/${name}`;
  contentRouter.get(url, async (_req, res) => {
    const data = await listRecords(name);
    res.json({ data: name === 'experiences' ? orderExperiences(data) : data });
  });
  contentRouter.get(`${url}/:slug`, async (req, res) => {
    const item = await model
      .findOne({ ...publicRecordFilter(name), slug: req.params.slug }, publicFields)
      .lean();
    return item ? res.json({ data: item }) : fail(res, 404, 'Record not found.');
  });
  const save = async (req, res) => {
    const parsed = schemas[name].safeParse(req.body);
    if (!parsed.success)
      return fail(
        res,
        422,
        'Check the record fields.',
        Object.fromEntries(
          parsed.error.issues.map((i) => [i.path.join('.') || 'record', i.message])
        )
      );
    const data = parsed.data;
    if (req.method === 'POST') {
      await model.create(data);
      return res.status(201).json({ data });
    }
    if (data.slug !== req.params.slug) return fail(res, 422, 'The record slug cannot change.');
    const updated = await model
      .findOneAndUpdate(
        { slug: data.slug },
        { $set: data },
        { returnDocument: 'after', runValidators: true, projection: publicFields }
      )
      .lean();
    return updated ? res.json({ data: updated }) : fail(res, 404, 'Record not found.');
  };
  contentRouter.post(url, writeLimit, adminOnly, jsonOnly, save);
  contentRouter.put(`${url}/:slug`, writeLimit, adminOnly, jsonOnly, save);
  contentRouter.delete(`${url}/:slug`, writeLimit, adminOnly, async (req, res) => {
    const deleted = await model.deleteOne({ slug: req.params.slug });
    return deleted.deletedCount
      ? res.json({ data: { deleted: true } })
      : fail(res, 404, 'Record not found.');
  });
}
