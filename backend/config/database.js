import mongoose from 'mongoose';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import {
  initialContent,
  starterExperiences,
  starterProjects,
  starterSkills,
} from '@aman/content/portfolio';
import { resources, ContactMessage } from '../models/index.js';
import { localDir, production } from './settings.js';

let localServer;
export async function connectDatabase() {
  let uri = process.env.MONGODB_URI;
  if (!uri) {
    if (production) throw new Error('MONGODB_URI is required.');
    const { MongoMemoryServer } = await import('mongodb-memory-server-core');
    const dbPath = path.join(localDir, 'mongo');
    await mkdir(dbPath, { recursive: true });
    localServer = await MongoMemoryServer.create({
      binary: { version: process.env.LOCAL_MONGO_VERSION || '7.0.32' },
      instance: { ip: '127.0.0.1', dbPath, storageEngine: 'wiredTiger', dbName: 'aman_portfolio' },
    });
    uri = localServer.getUri('aman_portfolio');
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 6500, bufferCommands: false });
  await Promise.all([...Object.values(resources), ContactMessage].map((m) => m.init()));
  await installPortfolioContent();
}

async function installResume(marker) {
  if (await marker.findOne({ _id: 'aman-resume-v1' })) return;
  const upgrading = await marker.findOne({ _id: 'starter-v1' });
  const originalRecords = { skills: starterSkills, experiences: starterExperiences };
  for (const [key, records] of Object.entries(initialContent)) {
    for (const record of records) {
      // The existing studio project gets a field-level update below; preserve edits and deletions.
      if (upgrading && key === 'projects' && starterProjects.some((p) => p.slug === record.slug))
        continue;
      const original = upgrading && originalRecords[key]?.find((item) => item.slug === record.slug);
      if (original) {
        // Match the entire old seed. An edited or deliberately deleted record stays as it is.
        await resources[key].updateOne(
          { ...original, updatedAt: { $exists: false } },
          { $set: record },
          { timestamps: false }
        );
      } else {
        await resources[key].updateOne(
          { slug: record.slug },
          { $setOnInsert: record },
          { upsert: true, timestamps: false }
        );
      }
    }
  }
  await marker.updateOne(
    { _id: 'aman-resume-v1' },
    { $setOnInsert: { installedAt: new Date() } },
    { upsert: true }
  );
}

export async function installPortfolioContent() {
  const marker = mongoose.connection.collection('portfolioSetup');
  await installResume(marker);
  const version = { _id: 'web-backend-learning-v1' };
  if (await marker.findOne(version)) return;

  const studio = starterProjects.find((p) => p.slug === 'studio-portfolio');
  const door = studio.caseStudy.find((note) => note.image === '/media/door-study.webp');
  const skill = initialContent.skills.find((s) => s.slug === 'ai-ml');
  const oldSummary =
    'An interactive home for code and design. Five studio doors, a tactile ability card and a guided project inquiry.';
  const oldAlt =
    'The studio directory with the UI/UX door swung open, revealing its topics and entry link.';
  await resources.projects.updateOne(
    { slug: studio.slug, summary: oldSummary },
    { $set: { summary: studio.summary } },
    { timestamps: false }
  );
  await resources.projects.updateOne(
    { slug: studio.slug, caseStudy: { $elemMatch: { image: door.image, imageAlt: oldAlt } } },
    { $set: { 'caseStudy.$[note].imageAlt': door.imageAlt } },
    { timestamps: false, arrayFilters: [{ 'note.image': door.image, 'note.imageAlt': oldAlt }] }
  );
  await resources.skills.updateOne(
    { slug: skill.slug, status: { $exists: false } },
    { $set: { status: skill.status } },
    { timestamps: false }
  );
  await marker.updateOne(version, { $setOnInsert: { installedAt: new Date() } }, { upsert: true });
}

export async function closeDatabase() {
  await mongoose.disconnect();
  if (localServer) await localServer.stop({ doCleanup: false });
}
