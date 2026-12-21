import 'server-only';
import mongoose from 'mongoose';

type MongooseCache = {
  connection: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  listenersAttached?: boolean;
};

const globalWithMongoose = globalThis as typeof globalThis & {
  mongooseCache?: MongooseCache;
};

const cache = (globalWithMongoose.mongooseCache ??= {
  connection: null,
  promise: null,
  listenersAttached: false,
});

function attachConnectionListeners(): void {
  if (cache.listenersAttached) return;
  cache.listenersAttached = true;

  mongoose.connection.on('disconnected', () => {
    cache.connection = null;
    cache.promise = null;
  });

  mongoose.connection.on('error', () => {
    if (mongoose.connection.readyState !== 1) {
      cache.connection = null;
      cache.promise = null;
    }
  });
}

/** Connect to MongoDB Atlas, reusing healthy connections and recovering cleanly on disconnects. */
export async function connectToDatabase(): Promise<typeof mongoose> {
  attachConnectionListeners();

  // Only reuse a genuinely open connection (readyState === 1).
  if (cache.connection && cache.connection.connection.readyState === 1) {
    return cache.connection;
  }

  // Clear stale cached state if the socket dropped.
  if (cache.connection && cache.connection.connection.readyState !== 1) {
    cache.connection = null;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is required to connect to MongoDB Atlas.');
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(uri, {
      dbName: process.env.MONGODB_DB || 'salt_story_studio',
      bufferCommands: false,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
      socketTimeoutMS: 20000,
      heartbeatFrequencyMS: 10000,
      maxPoolSize: 10,
      minPoolSize: 0,
    });
  }

  try {
    const conn = await cache.promise;
    if (conn.connection.readyState !== 1) {
      cache.connection = null;
      cache.promise = null;
      throw new Error('MongoDB connection is not in a connected state.');
    }
    cache.connection = conn;
    return conn;
  } catch (error) {
    cache.connection = null;
    cache.promise = null;
    throw error;
  }
}
