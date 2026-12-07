const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connect to MongoDB using MONGO_URI or an optional in-memory server
 * when USE_MEMORY_DB=true (useful for automated tests and local demos without mongod).
 */
const connectDB = async () => {
  const useMemory = process.env.USE_MEMORY_DB === 'true';
  let uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/greenloop';

  if (useMemory) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      instance: { launchTimeout: 60000 },
    });
    uri = memoryServer.getUri();
    console.log('Connected to In-Memory MongoDB for testing/demo');
  }

  const conn = await mongoose.connect(uri);
  if (!useMemory) {
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  }
  return conn;
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

module.exports = { connectDB, disconnectDB };
