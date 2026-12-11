import mongoose from 'mongoose';
import { rooms } from '@aman/content/portfolio';

const { Schema, model } = mongoose;
const base = {
  slug: { type: String, required: true, unique: true },
  order: { type: Number, default: 0 },
};
const options = { timestamps: true, versionKey: false, strict: 'throw' };
const projectSchema = new Schema(
  {
    ...base,
    title: String,
    category: String,
    summary: String,
    technologies: [String],
    image: String,
    imageAlt: String,
    liveUrl: String,
    githubUrl: String,
    caseStudyUrl: String,
    placeholder: Boolean,
    featured: Boolean,
    caseStudy: [
      new Schema(
        { heading: String, body: String, image: String, imageAlt: String },
        { _id: false }
      ),
    ],
  },
  options
);
const skillSchema = new Schema(
  {
    ...base,
    name: String,
    level: { type: Number, min: 0, max: 100, default: null },
    status: String,
    tools: [String],
  },
  options
);
const experienceSchema = new Schema(
  {
    ...base,
    kind: String,
    role: String,
    organization: String,
    startDate: String,
    endDate: String,
    current: Boolean,
    description: String,
    responsibilities: [String],
    placeholder: Boolean,
  },
  options
);
export const resources = {
  projects: model('Project', projectSchema, 'projects'),
  skills: model('Skill', skillSchema, 'skills'),
  experiences: model('Experience', experienceSchema, 'experiences'),
};

const messageSchema = new Schema(
  {
    requestId: { type: String, required: true, unique: true },
    fingerprint: { type: String, required: true, unique: true },
    name: String,
    email: String,
    phone: String,
    company: String,
    requirement: String,
    budget: String,
    timeline: String,
    description: String,
    additional: String,
    notification: {
      status: { type: String, enum: ['pending', 'sending', 'sent', 'preview'], default: 'pending' },
      attempts: { type: Number, default: 0 },
      nextAttemptAt: { type: Date, default: Date.now },
      leaseUntil: Date,
      leaseId: String,
      completedAt: Date,
    },
  },
  options
);
messageSchema.index({ 'notification.status': 1, 'notification.nextAttemptAt': 1 });
export const ContactMessage = model('ContactMessage', messageSchema, 'contactMessages');

export const publicFields = '-_id -createdAt -updatedAt';
const categories = rooms.map((room) => room.slug);
export function publicRecordFilter(collection) {
  return collection === 'projects' ? { category: { $in: categories } } : {};
}
export function listRecords(collection) {
  return resources[collection]
    .find(publicRecordFilter(collection), publicFields)
    .sort({ order: 1, slug: 1 })
    .lean();
}
