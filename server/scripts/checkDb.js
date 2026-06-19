const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Lab = require('../models/Lab');
const Test = require('../models/Test');
const LabTest = require('../models/LabTest');
const TimeSlot = require('../models/TimeSlot');
const CollectionZone = require('../models/CollectionZone');
const Agent = require('../models/Agent');
const Promotion = require('../models/Promotion');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/lab_test_booking';

const checkDatabaseData = async () => {
  try {
    console.log('Connecting to database to fetch sample data...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected successfully. Querying collections...\n');

    // 1. Fetch Users
    const users = await User.find().select('-password');
    console.log('=== USERS COLLECTION ===');
    console.log(`Total: ${users.length} users`);
    users.forEach((u, i) => {
      console.log(`  [${i+1}] Name: ${u.name} | Role: ${u.role} | Email/Phone: ${u.email || u.phone}`);
    });
    console.log('');

    // 2. Fetch Labs
    const labs = await Lab.find();
    console.log('=== LABS COLLECTION ===');
    console.log(`Total: ${labs.length} labs`);
    labs.forEach((l, i) => {
      console.log(`  [${i+1}] Name: ${l.name} | Rating: ${l.rating} | Address: ${l.address}`);
    });
    console.log('');

    // 3. Fetch Master Tests Catalog
    const tests = await Test.find();
    console.log('=== MASTER TESTS COLLECTION ===');
    console.log(`Total: ${tests.length} tests`);
    tests.forEach((t, i) => {
      console.log(`  [${i+1}] Name: ${t.name} | Category: ${t.category} | Sample: ${t.sampleType}`);
    });
    console.log('');

    // 4. Fetch Home Collection Zones
    const zones = await CollectionZone.find();
    console.log('=== COLLECTION ZONES COLLECTION ===');
    console.log(`Total: ${zones.length} zones`);
    zones.forEach((z, i) => {
      console.log(`  [${i+1}] Zone: ${z.zoneName} | Fee: LKR ${z.fee} | Type: ${z.location.type}`);
    });
    console.log('');

    // 5. Fetch Collection Agents
    const agents = await Agent.find();
    console.log('=== AGENTS COLLECTION ===');
    console.log(`Total: ${agents.length} agents`);
    agents.forEach((a, i) => {
      console.log(`  [${i+1}] Agent: ${a.name} | Phone: ${a.phone} | Status: ${a.status}`);
    });
    console.log('');

    // 6. Fetch Promotion Codes
    const promos = await Promotion.find();
    console.log('=== PROMOTIONS COLLECTION ===');
    console.log(`Total: ${promos.length} codes`);
    promos.forEach((p, i) => {
      console.log(`  [${i+1}] Code: ${p.code} | Discount: ${p.value}${p.discountType === 'percentage' ? '%' : ' LKR'} | Active: ${p.isActive}`);
    });
    console.log('');

    await mongoose.connection.close();
    console.log('Database connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('Failed to read database:', error);
    process.exit(1);
  }
};

checkDatabaseData();
