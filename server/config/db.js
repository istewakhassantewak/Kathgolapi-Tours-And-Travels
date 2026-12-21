import mongoose from 'mongoose';
import * as models from '../models/index.js';
import { env } from './env.js';

export async function ensureModelIndexes() {
  const entries = Object.entries(models).filter(([, model]) => typeof model?.createIndexes === 'function');
  const results = await Promise.allSettled(entries.map(([, model]) => model.createIndexes()));
  results.forEach((result, idx) => {
    if (result.status === 'rejected') {
      const [name] = entries[idx];
      console.warn(
        `[WARNING] Could not create MongoDB indexes for ${name}: ${result.reason?.message || result.reason}`
      );
    }
  });
}

export async function connectDatabase() {
  if (!env.mongodbUri) {
    throw new Error('MONGODB_URI is missing in server environment variables.');
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(env.mongodbUri, {
    autoIndex: !env.isProd,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
  });

  console.log('MongoDB Atlas connected successfully.');
  await ensureModelIndexes();
}

export function isDatabaseReady() {
  return mongoose.connection.readyState === 1;
}
