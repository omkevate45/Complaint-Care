const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod = null;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/complaint_system';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.warn(`Could not connect to external MongoDB (${error.message}).`);
    console.log('Starting In-Memory MongoDB Server fallback...');
    try {
      mongod = await MongoMemoryServer.create();
      const memUri = mongod.getUri();
      const conn = await mongoose.connect(memUri);
      console.log(`In-Memory MongoDB successfully connected at ${memUri}`);

      // Auto seed initial demo accounts & complaints if empty
      const User = require('../models/User');
      const userCount = await User.countDocuments();
      if (userCount === 0) {
        console.log('Seeding initial demo data for In-Memory MongoDB...');
        const { seedDataLogic } = require('../utils/seed');
        await seedDataLogic();
      }

      return conn;
    } catch (memErr) {
      console.error(`In-Memory MongoDB Error: ${memErr.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
