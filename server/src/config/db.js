import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;

/**
 * Connect to MongoDB using MONGO_URI or an in-memory instance when USE_MEMORY_DB=true.
 * Caches the connection promise across serverless invocations.
 */
export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (globalThis.__marinaMongooseConnectPromise) {
    return globalThis.__marinaMongooseConnectPromise;
  }

  if (!env.useMemoryDb && process.env.VERCEL && !process.env.MONGO_URI) {
    const err = new Error('MONGO_URI environment variable is not configured.');
    err.statusCode = 503;
    throw err;
  }

  globalThis.__marinaMongooseConnectPromise = (async () => {
    let uri = env.mongoUri;

    if (env.useMemoryDb) {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      uri = memoryServer.getUri();
      console.log('[DB] Using in-memory MongoDB instance');
    }

    mongoose.set('strictQuery', true);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    console.log(`[DB] Connected to MongoDB (${env.useMemoryDb ? 'memory' : 'configured URI'})`);
    return mongoose.connection;
  })();

  try {
    return await globalThis.__marinaMongooseConnectPromise;
  } catch (err) {
    globalThis.__marinaMongooseConnectPromise = null;
    throw err;
  }
}

/**
 * Disconnect from MongoDB and stop in-memory server if active.
 */
export async function disconnectDB() {
  globalThis.__marinaMongooseConnectPromise = null;
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
