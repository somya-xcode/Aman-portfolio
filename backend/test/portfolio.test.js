import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import { SMTPServer } from 'smtp-server';
import { inquiryOptions } from '@aman/content/inquiry';
import { originalContent } from '@aman/content/portfolio';

// Use a disposable database and a local SMTP receiver. No development or live records are touched.
let db,
  smtp,
  server,
  base,
  models,
  mail,
  closeDb,
  rejectMail = false;
const delivered = [];
const token = randomUUID();
const brief = {
  name: 'Test visitor',
  email: 'portfolio-test@example.invalid',
  phone: '+91 00000 00000',
  company: '',
  requirement: inquiryOptions.requirement[0],
  budget: inquiryOptions.budget[1],
  timeline: inquiryOptions.timeline[2],
  description: 'Check the complete inquiry and mail delivery flow.',
  additional: '',
};
before(async () => {
  db = await MongoMemoryServer.create({
    binary: { version: process.env.LOCAL_MONGO_VERSION || '7.0.32' },
  });
  smtp = new SMTPServer({
    authOptional: true,
    disabledCommands: ['AUTH', 'STARTTLS'],
    logger: false,
    onRcptTo(_address, _session, cb) {
      cb(rejectMail ? new Error('Temporary fixture rejection') : null);
    },
    onData(stream, _session, cb) {
      let raw = '';
      stream.setEncoding('utf8');
      stream.on('data', (part) => {
        raw += part;
      });
      stream.on('end', () => {
        delivered.push(raw);
        cb();
      });
    },
  });
  await new Promise((resolve) => smtp.listen(0, '127.0.0.1', resolve));
  Object.assign(process.env, {
    NODE_ENV: 'test',
    MONGODB_URI: db.getUri('portfolio_test'),
    ADMIN_TOKEN: token,
    SMTP_HOST: '127.0.0.1',
    SMTP_PORT: String(smtp.server.address().port),
    SMTP_LOCAL_PLAINTEXT: 'true',
    SMTP_SECURE: 'false',
    SMTP_USER: '',
    SMTP_PASS: '',
    EMAIL_FROM: 'studio@example.invalid',
    AMAN_EMAIL: 'owner@example.invalid',
    SITE_URL: 'http://localhost:5173',
    TRUST_PROXY_HOPS: '0',
  });
  const database = await import('../config/database.js');
  closeDb = database.closeDatabase;
  await database.connectDatabase();
  models = await import('../models/index.js');
  mail = await import('../services/notifications.js');
  const { app } = await import('../app.js');
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await mail?.stopMailWorker();
  await closeDb?.();
  await db?.stop();
  if (smtp) await new Promise((resolve) => smtp.close(resolve));
});

const request = (route, method = 'GET', body, headers = {}) =>
  fetch(base + route, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const submit = (value, key = randomUUID()) =>
  request('/contact', 'POST', value, { 'Idempotency-Key': key });

test('the public catalogue serves the résumé projects, skills and chronological milestones', async () => {
  const res = await request('/content');
  const { data } = await res.json();
  assert.equal(res.status, 200);
  assert.deepEqual(
    data.projects.filter((p) => !p.placeholder).map((p) => p.slug),
    ['studio-portfolio', 'universal-database-system-interface', 'expense-tracker', 'weather-app']
  );
  assert.equal(
    data.projects.find((p) => p.slug === 'weather-app').githubUrl,
    'https://github.com/amangit2005/weather-app'
  );
  assert.deepEqual(data.skills.find((s) => s.slug === 'languages').tools, ['Python', 'Java']);
  assert.ok(data.skills.every((s) => s.level === null));
  const published = data.experiences.filter((e) => !e.placeholder);
  assert.deepEqual(
    published.map((e) => e.startDate || e.endDate),
    ['2022', '2024', '2026', '2027', '']
  );
  assert.equal(published.find((e) => e.slug === 'education').current, true);
  assert.equal(published.find((e) => e.slug === 'achievements').responsibilities.length, 5);
  const auth = { Authorization: `Bearer ${token}` };
  for (const entry of published) {
    assert.equal((await request(`/experiences/${entry.slug}`, 'PUT', entry, auth)).status, 200);
  }
  assert.equal((await request('/contactMessages')).status, 404);
});

test('protected management supports create, read, replace and delete in each collection', async () => {
  const auth = { Authorization: `Bearer ${token}` };
  assert.equal((await request('/admin/session', 'POST', {}, auth)).status, 200);
  for (const [group, sample] of Object.entries({
    skills: { name: 'Fixture', level: 0 },
    projects: {
      title: 'Fixture',
      summary: 'Integration test record.',
      category: 'web-development',
    },
    experiences: { kind: 'Education', role: 'Fixture', startDate: '2026-01' },
  })) {
    const record = { ...sample, slug: 'fixture' };
    assert.equal((await request(`/${group}`, 'POST', record)).status, 401);
    assert.equal((await request(`/${group}`, 'POST', record, auth)).status, 201);
    assert.equal((await request(`/${group}/fixture`)).status, 200);
    assert.equal(
      (await request(`/${group}/fixture`, 'PUT', { ...record, order: 17 }, auth)).status,
      200
    );
    assert.equal((await request(`/${group}/fixture`, 'DELETE', undefined, auth)).status, 200);
    assert.equal((await request(`/${group}/fixture`)).status, 404);
  }
  assert.equal(
    (await request('/skills', 'POST', { slug: 'invalid', name: 'Fixture', level: 101 }, auth))
      .status,
    422
  );
});

test('invalid and honeypot submissions do not create contact records', async () => {
  const invalid = await submit({ ...brief, phone: 'missing', budget: '', description: '' });
  assert.equal(invalid.status, 422);
  assert.deepEqual(Object.keys((await invalid.json()).error.fields).sort(), [
    'budget',
    'description',
    'phone',
  ]);
  assert.equal((await submit({ ...brief, websiteConfirm: 'filled' })).status, 202);
  assert.equal(await models.ContactMessage.countDocuments(), 0);
});

test('concurrent and repeated inquiries produce one record and one SMTP notification', async () => {
  const key = randomUUID();
  const results = await Promise.all([
    submit(brief, key),
    submit(brief, key),
    submit(brief, randomUUID()),
  ]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 200, 201]);
  await mail.wakeMail();
  assert.equal(await models.ContactMessage.countDocuments(), 1);
  assert.equal(delivered.length, 1);
  assert.match(delivered[0], /To: owner@example.invalid/i);
  assert.match(delivered[0], /Test visitor/);
  assert.equal((await models.ContactMessage.findOne()).notification.status, 'sent');
  const original = await models.ContactMessage.findOne();
  assert.equal(
    (await submit({ ...brief, description: 'A genuinely different brief.' }, original.requestId))
      .status,
    409
  );
});

test('SMTP failure leaves a retryable notification without asking the visitor to submit again', async () => {
  rejectMail = true;
  const value = {
    ...brief,
    description: 'Exercise notification recovery after a temporary mail failure.',
  };
  assert.equal((await submit(value)).status, 201);
  await mail.wakeMail();
  const saved = await models.ContactMessage.findOne({ description: value.description });
  assert.equal(saved.notification.status, 'pending');
  assert.ok(saved.notification.nextAttemptAt > new Date());
  rejectMail = false;
  await models.ContactMessage.updateOne(
    { _id: saved._id },
    { $set: { 'notification.nextAttemptAt': new Date(0) } }
  );
  await mail.wakeMail();
  assert.equal((await models.ContactMessage.findById(saved._id)).notification.status, 'sent');
  assert.equal(delivered.length, 2);
});

test('the inquiry rate limit returns a structured retry response', async () => {
  let response;
  for (let i = 0; i < 13; i++) {
    response = await submit({ ...brief, websiteConfirm: 'filled' });
    if (response.status === 429) break;
  }
  assert.equal(response.status, 429);
  assert.ok(response.headers.get('retry-after'));
  assert.ok((await response.json()).error.message);
});

test('the résumé upgrade preserves edits and deletions on an existing starter installation', async () => {
  const { projects, skills, experiences } = models.resources;
  const setup = skills.db.collection('portfolioSetup');
  await setup.deleteOne({ _id: 'aman-resume-v1' });
  await setup.insertOne({ _id: 'starter-v1' });

  const original = originalContent.skills.find((s) => s.slug === 'frontend');
  await skills.collection.replaceOne({ slug: 'frontend' }, { ...original });
  await skills.updateOne({ slug: 'languages' }, { $set: { tools: ['Kotlin'] } });
  await experiences.deleteOne({ slug: 'education' });
  await projects.deleteOne({ slug: 'weather-app' });

  const { installPortfolioContent } = await import('../config/database.js');
  await Promise.all([installPortfolioContent(), installPortfolioContent()]);
  assert.ok((await skills.findOne({ slug: 'frontend' })).tools.includes('HTML'));
  assert.deepEqual((await skills.findOne({ slug: 'languages' }).lean()).tools, ['Kotlin']);
  assert.equal(await experiences.countDocuments({ slug: 'education' }), 0);
  assert.equal(await projects.countDocuments({ slug: 'weather-app' }), 1);

  await projects.deleteOne({ slug: 'weather-app' });
  await installPortfolioContent();
  assert.equal(await projects.countDocuments({ slug: 'weather-app' }), 0);
});
