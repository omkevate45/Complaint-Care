const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('../models/User');
const Agent = require('../models/Agent');
const Complaint = require('../models/Complaint');
const Feedback = require('../models/Feedback');

dotenv.config();

const seedDataLogic = async () => {
  // Clear existing data
  await User.deleteMany({});
  await Agent.deleteMany({});
  await Complaint.deleteMany({});
  await Feedback.deleteMany({});

  console.log('Cleared existing collections...');

  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('admin123', salt);
  const agentPassword = await bcrypt.hash('agent123', salt);
  const userPassword = await bcrypt.hash('user123', salt);

  // 1. Create Users
  const admin = await User.create({
    name: 'System Admin',
    email: 'admin@complaint.com',
    password: adminPassword,
    phone: '1234567890',
    role: 'ADMIN',
  });

  const agentUser1 = await User.create({
    name: 'Alex TechAgent',
    email: 'agent.tech@complaint.com',
    password: agentPassword,
    phone: '9876543210',
    role: 'AGENT',
  });

  const agentUser2 = await User.create({
    name: 'Brenda BillingAgent',
    email: 'agent.billing@complaint.com',
    password: agentPassword,
    phone: '5551234567',
    role: 'AGENT',
  });

  const user1 = await User.create({
    name: 'John Doe',
    email: 'john@example.com',
    password: userPassword,
    phone: '1112223333',
    role: 'USER',
  });

  const user2 = await User.create({
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: userPassword,
    phone: '4445556666',
    role: 'USER',
  });

  // 2. Create Agents
  const agent1 = await Agent.create({
    user: agentUser1._id,
    department: 'Technical',
  });

  const agent2 = await Agent.create({
    user: agentUser2._id,
    department: 'Billing',
  });

  // 3. Create Complaints
  const complaint1 = await Complaint.create({
    title: 'Server Timeout on Payment Page',
    description: 'Whenever I try to submit payment, the gateway hangs and returns a 504 error.',
    category: 'Technical',
    status: 'In Progress',
    createdBy: user1._id,
    assignedTo: agent1._id,
    comments: [
      {
        sender: user1._id,
        senderRole: 'USER',
        message: 'It happens specifically on Chrome browser.',
      },
      {
        sender: agentUser1._id,
        senderRole: 'AGENT',
        message: 'Inspecting backend payment log trace now.',
      },
    ],
  });

  const complaint2 = await Complaint.create({
    title: 'Incorrect Billing Charge for August',
    description: 'I was charged $49 instead of the promotional $29 subscription rate.',
    category: 'Billing',
    status: 'Resolved',
    createdBy: user2._id,
    assignedTo: agent2._id,
    resolvedAt: new Date(),
    comments: [
      {
        sender: agentUser2._id,
        senderRole: 'AGENT',
        message: 'Refund coupon of $20 has been processed to your payment method.',
      },
    ],
  });

  const complaint3 = await Complaint.create({
    title: 'Unable to update user profile picture',
    description: 'Upload fails with file format error even when uploading PNG images.',
    category: 'Technical',
    status: 'Pending',
    createdBy: user1._id,
  });

  // Update Agent assigned complaints list
  agent1.assignedComplaints.push(complaint1._id);
  await agent1.save();

  agent2.assignedComplaints.push(complaint2._id);
  await agent2.save();

  // 4. Create Feedback
  await Feedback.create({
    complaint: complaint2._id,
    user: user2._id,
    agent: agent2._id,
    rating: 5,
    comment: 'Very fast response and full refund provided quickly! Excellent service.',
  });

  console.log('Seed Data Successfully Created!');
  console.log('--------------------------------------------------');
  console.log('DEMO ACCOUNTS:');
  console.log('Admin  : admin@complaint.com | admin123');
  console.log('Agent 1: agent.tech@complaint.com | agent123 (Technical)');
  console.log('Agent 2: agent.billing@complaint.com | agent123 (Billing)');
  console.log('User 1 : john@example.com | user123');
  console.log('User 2 : jane@example.com | user123');
  console.log('--------------------------------------------------');
};

const runStandaloneSeed = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/complaint_system';
    console.log(`Connecting to MongoDB at ${uri}...`);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    console.log('Connected to MongoDB for seeding...');
    await seedDataLogic();
    process.exit(0);
  } catch (error) {
    console.error('Seeding Error with external MongoDB:', error.message);
    console.log('Note: When the backend server starts, it will automatically use an In-Memory MongoDB instance and seed demo accounts if no external MongoDB is running.');
    process.exit(1);
  }
};

if (require.main === module) {
  runStandaloneSeed();
}

module.exports = { seedDataLogic };
