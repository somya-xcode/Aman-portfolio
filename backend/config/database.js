import mongoose from 'mongoose';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { initialContent, originalContent } from '@aman/content/portfolio';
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

export async function installPortfolioContent() {
  const marker = mongoose.connection.collection('portfolioSetup');
  if (await marker.findOne({ _id: 'aman-resume-v1' })) return;
  const upgrading = await marker.findOne({ _id: 'starter-v1' });
  for (const [key, records] of Object.entries(initialContent)) {
    for (const record of records) {
      const original = upgrading && originalContent[key].find((item) => item.slug === record.slug);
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

export async function closeDatabase() {
  await mongoose.disconnect();
  if (localServer) await localServer.stop({ doCleanup: false });
}
