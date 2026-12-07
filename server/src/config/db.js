import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

mongoose.set('strictQuery', true);

export async function connectDB(uri = env.MONGO_URI) {
  await mongoose.connect(uri, { autoIndex: true });
  logger.info('MongoDB connected');
}

export const disconnectDB = () => mongoose.disconnect();
