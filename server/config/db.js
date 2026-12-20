import mongoose from 'mongoose';
import { env } from './env.js';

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
}

export function isDatabaseReady() {
  return mongoose.connection.readyState === 1;
}
