const mongoose = require('mongoose');
require('dotenv').config();

let mongoServer;

/**
 * Connects to MongoDB.
 * Attempts to connect to process.env.MONGODB_URI or local MongoDB.
 * If local MongoDB is not running, falls back to mongodb-memory-server so tests always run successfully.
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/session06_hw';
  
  try {
    // Attempt standard connection with 2 second timeout for fast fallback if local server isn't running
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000
    });
    console.log(`[Database] Connected successfully to MongoDB: ${uri}`);
  } catch (err) {
    console.log('[Database] Local MongoDB not reachable. Initializing In-Memory MongoDB Server for demo execution...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();
      await mongoose.connect(memoryUri);
      console.log(`[Database] Connected to In-Memory MongoDB Server: ${memoryUri}`);
    } catch (memErr) {
      console.error('[Database] Failed to connect to MongoDB:', memErr.message);
      throw memErr;
    }
  }
}

/**
 * Disconnects from MongoDB and cleans up resources.
 */
async function disconnectDB() {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
  console.log('[Database] Disconnected from MongoDB.');
}

module.exports = { connectDB, disconnectDB };
