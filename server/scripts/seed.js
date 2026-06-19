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

const seedDatabase = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected. Cleaning collections...');

    // Clean all collections
    await User.deleteMany({});
    await Lab.deleteMany({});
    await Test.deleteMany({});
    await LabTest.deleteMany({});
    await TimeSlot.deleteMany({});
    await CollectionZone.deleteMany({});
    await Agent.deleteMany({});
    await Promotion.deleteMany({});

    console.log('Collections cleaned. Creating users...');

    // 1. Create admin user
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@labflow.lk',
      password: 'admin123',
      role: 'admin',
      isVerified: true
    });

    // 2. Create lab accounts
    const lankaUser = await User.create({
      name: 'Lanka Hospitals Staff',
      email: 'contact@lankahospitals.lk',
      password: 'lanka123',
      phone: '0115431111',
      role: 'lab',
      isVerified: true
    });

    const asiriUser = await User.create({
      name: 'Asiri Health Staff',
      email: 'contact@asiri.lk',
      password: 'asiri123',
      phone: '0114524400',
      role: 'lab',
      isVerified: true
    });

    // 3. Create sample patient account
    const patient = await User.create({
      name: 'Chaminda Silva',
      email: 'chaminda@gmail.com',
      phone: '0771234567',
      role: 'patient',
      isVerified: true,
      familyMembers: [
        { name: 'Nirmala Silva', age: 48, gender: 'Female', relation: 'Spouse' },
        { name: 'Kasun Silva', age: 16, gender: 'Male', relation: 'Son' }
      ]
    });

    console.log('Users created. Creating labs...');

    // 4. Create Labs
    const lankaLab = await Lab.create({
      userId: lankaUser._id,
      name: 'Lanka Hospitals Diagnostics',
      logo: 'https://images.unsplash.com/photo-1516841273335-e39b37888115?auto=format&fit=crop&q=80&w=150',
      banner: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=1200',
      description: 'Accredited clinical diagnostics laboratory providing highly accurate medical test reports with world-class care.',
      address: '578 Elvitigala Mawatha, Colombo 00500',
      location: {
        type: 'Point',
        coordinates: [79.8781, 6.9068] // [lng, lat]
      },
      isApproved: true,
      workingHours: { open: '07:00', close: '20:00' },
      rating: 4.8,
      reviewsCount: 15
    });

    const asiriLab = await Lab.create({
      userId: asiriUser._id,
      name: 'Asiri Laboratories',
      logo: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&q=80&w=150',
      banner: 'https://images.unsplash.com/photo-1579154204601-01588f351166?auto=format&fit=crop&q=80&w=1200',
      description: 'Providing a comprehensive range of clinical pathology and medical screening packages using advanced technology.',
      address: '181 Kirula Road, Colombo 00500',
      location: {
        type: 'Point',
        coordinates: [79.8732, 6.8920] // [lng, lat]
      },
      isApproved: true,
      workingHours: { open: '06:00', close: '22:00' },
      rating: 4.6,
      reviewsCount: 8
    });

    console.log('Labs created. Creating tests...');

    // 5. Create master tests catalog
    const testsData = [
      {
        name: 'Full Blood Count (FBC)',
        slug: 'full-blood-count',
        category: 'Hematology',
        description: 'Measures key components of your blood, including red blood cells, white blood cells, and platelets. Checks for anemia and infections.',
        preparation: 'No special preparation needed.',
        sampleType: 'Blood',
        turnaroundTime: '12 Hours'
      },
      {
        name: 'Lipid Profile (Cholesterol)',
        slug: 'lipid-profile',
        category: 'Biochemistry',
        description: 'Measures cholesterol levels (total, HDL, LDL) and triglycerides to assess cardiovascular risk.',
        preparation: 'Fasting required for 10-12 hours before sample collection. Water is allowed.',
        sampleType: 'Blood',
        turnaroundTime: '24 Hours'
      },
      {
        name: 'Fasting Blood Sugar (FBS)',
        slug: 'fasting-blood-sugar',
        category: 'Biochemistry',
        description: 'Measures blood glucose concentration after fasting to diagnose or monitor diabetes.',
        preparation: 'Fasting required for 8-10 hours. Do not eat or drink anything except water.',
        sampleType: 'Blood',
        turnaroundTime: '8 Hours'
      },
      {
        name: 'Thyroid Profile (T3, T4, TSH)',
        slug: 'thyroid-profile',
        category: 'Hormones',
        description: 'Evaluates thyroid gland function by checking hormone levels. Diagnoses hyperthyroidism and hypothyroidism.',
        preparation: 'No special preparation needed.',
        sampleType: 'Blood',
        turnaroundTime: '24 Hours'
      },
      {
        name: 'Liver Function Test (LFT)',
        slug: 'liver-function-test',
        category: 'Biochemistry',
        description: 'Assesses liver health by measuring enzymes, proteins, and bilirubin levels in the blood.',
        preparation: 'No special preparation needed.',
        sampleType: 'Blood',
        turnaroundTime: '24 Hours'
      },
      {
        name: 'Renal Function Test (RFT)',
        slug: 'renal-function-test',
        category: 'Biochemistry',
        description: 'Evaluates kidney filtration capacity by measuring blood urea, creatinine, and electrolytes.',
        preparation: 'No special preparation needed.',
        sampleType: 'Blood',
        turnaroundTime: '12 Hours'
      },
      {
        name: 'COVID-19 PCR Test',
        slug: 'covid-19-pcr',
        category: 'Microbiology',
        description: 'Real-time PCR test to detect genetic material of the SARS-CoV-2 virus.',
        preparation: 'Do not eat, drink, smoke, or chew gum for 30 minutes before the swab.',
        sampleType: 'Nasal Swab',
        turnaroundTime: '24 Hours'
      }
    ];

    const tests = await Test.insertMany(testsData);

    console.log('Tests created. Mapping tests to labs...');

    // 6. Map tests to Lanka Hospitals Lab
    const lankaPrices = {
      'full-blood-count': 1200,
      'lipid-profile': 2200,
      'fasting-blood-sugar': 450,
      'thyroid-profile': 3500,
      'liver-function-test': 2800,
      'renal-function-test': 1900,
      'covid-19-pcr': 6500
    };

    // Map tests to Asiri Lab
    const asiriPrices = {
      'full-blood-count': 1100,
      'lipid-profile': 2000,
      'fasting-blood-sugar': 400,
      'thyroid-profile': 3300,
      'liver-function-test': 2700,
      'renal-function-test': 1800,
      'covid-19-pcr': 6000
    };

    const labTestMappings = [];

    tests.forEach(test => {
      if (lankaPrices[test.slug]) {
        labTestMappings.push({
          labId: lankaLab._id,
          testId: test._id,
          price: lankaPrices[test.slug],
          isAvailable: true
        });
      }
      if (asiriPrices[test.slug]) {
        labTestMappings.push({
          labId: asiriLab._id,
          testId: test._id,
          price: asiriPrices[test.slug],
          isAvailable: true
        });
      }
    });

    await LabTest.insertMany(labTestMappings);

    console.log('Lab tests mapped. Creating time slots...');

    // 7. Create available booking slots
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const timeRanges = [
      { start: '08:00', end: '09:00' },
      { start: '09:00', end: '10:00' },
      { start: '10:00', end: '11:00' },
      { start: '11:00', end: '12:00' },
      { start: '14:00', end: '15:00' },
      { start: '15:00', end: '16:00' }
    ];

    const slots = [];
    [lankaLab, asiriLab].forEach(lab => {
      days.forEach(day => {
        timeRanges.forEach(range => {
          slots.push({
            labId: lab._id,
            dayOfWeek: day,
            startTime: range.start,
            endTime: range.end,
            maxBookings: 5
          });
        });
      });
    });

    await TimeSlot.insertMany(slots);

    console.log('Time slots created. Creating collection zones...');

    // 8. Create home collection zones for Lanka Hospitals and Asiri (around Colombo)
    // Lanka Hospitals zone covers Colombo 3, 5, 7, 8
    await CollectionZone.create({
      labId: lankaLab._id,
      zoneName: 'Colombo Central Zone',
      location: {
        type: 'Polygon',
        coordinates: [[
          [79.8500, 6.9400],
          [79.9000, 6.9400],
          [79.9000, 6.8800],
          [79.8500, 6.8800],
          [79.8500, 6.9400] // closed loop
        ]]
      },
      fee: 450
    });

    // Asiri Laboratories zone covers Colombo suburban
    await CollectionZone.create({
      labId: asiriLab._id,
      zoneName: 'Colombo Metro Zone',
      location: {
        type: 'Polygon',
        coordinates: [[
          [79.8200, 6.9600],
          [79.9200, 6.9600],
          [79.9200, 6.8400],
          [79.8200, 6.8400],
          [79.8200, 6.9600] // closed loop
        ]]
      },
      fee: 400
    });

    console.log('Collection zones created. Creating agents...');

    // 9. Create collection agents
    await Agent.create({
      name: 'Sunil Perera',
      phone: '0779876543',
      labId: lankaLab._id,
      status: 'active',
      currentLocation: { lat: 6.9068, lng: 79.8781 } // starts at Lanka Hospitals
    });

    await Agent.create({
      name: 'Nuwan Fernando',
      phone: '0715566778',
      labId: asiriLab._id,
      status: 'active',
      currentLocation: { lat: 6.8920, lng: 79.8732 } // starts at Asiri Health
    });

    console.log('Agents created. Creating discount coupon codes...');

    // 10. Create promotions
    await Promotion.create({
      code: 'LABFLOW10',
      discountType: 'percentage',
      value: 10,
      expiryDate: new Date('2027-12-31'),
      isActive: true
    });

    await Promotion.create({
      code: 'DISCOUNT500',
      discountType: 'fixed',
      value: 500,
      expiryDate: new Date('2027-12-31'),
      isActive: true
    });

    console.log('\n==================================================');
    console.log('DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('==================================================');
    console.log('Admin Account:       admin@labflow.lk / admin123');
    console.log('Lanka Lab Partner:   contact@lankahospitals.lk / lanka123');
    console.log('Asiri Lab Partner:   contact@asiri.lk / asiri123');
    console.log('Patient Account:     0771234567 (OTP login) or chaminda@gmail.com');
    console.log('==================================================\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed with error:', error);
    process.exit(1);
  }
};

seedDatabase();
