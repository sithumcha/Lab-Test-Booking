const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Test = require('../models/Test');
const Lab = require('../models/Lab');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/lab_test_booking';

const runTests = async () => {
  console.log('\n=========================================');
  console.log('STARTING BACKEND API INTEGRATION TESTS');
  console.log('=========================================\n');

  try {
    console.log('1. Connecting to MongoDB database...');
    await mongoose.connect(MONGO_URI);
    console.log('✓ Database connected successfully.\n');

    console.log('2. Querying user profiles collection...');
    const usersCount = await User.countDocuments();
    console.log(`✓ User collection queried successfully. Found: ${usersCount} users.\n`);

    console.log('3. Querying master test catalogue...');
    const tests = await Test.find().limit(3);
    console.log(`✓ Test catalogue queried successfully. First tests found:`);
    tests.forEach((t, i) => console.log(`   [${i + 1}] Name: ${t.name} (${t.category})`));
    console.log('');

    console.log('4. Querying active laboratory partners...');
    const labs = await Lab.find({ isApproved: true });
    console.log(`✓ Labs registry queried successfully. Active approved labs:`);
    labs.forEach((l, i) => console.log(`   [${i + 1}] Name: ${l.name} - Address: ${l.address}`));
    console.log('');

    console.log('=========================================');
    console.log('ALL INTEGRATION TEST CHECKS COMPLETED SUCCESSFULLY!');
    console.log('=========================================\n');
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Integration check failed with error:', error.message);
    process.exit(1);
  }
};

runTests();
