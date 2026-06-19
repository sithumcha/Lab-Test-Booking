const User = require('../models/User');
const Lab = require('../models/Lab');
const Booking = require('../models/Booking');
const Payout = require('../models/Payout');
const Test = require('../models/Test');

/**
 * Platform KPIs dashboard stats calculation
 */
const getStats = async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments();
    const paidBookings = await Booking.find({ paymentStatus: 'paid' });
    
    // Revenue calculations
    const grossRevenue = paidBookings.reduce((sum, b) => sum + b.totalAmount, 0);
    // Platform commission is 15%
    const platformCommission = grossRevenue * 0.15;
    const labEarnings = grossRevenue - platformCommission;

    const patientCount = await User.countDocuments({ role: 'patient' });
    const labCount = await Lab.countDocuments();
    const approvedLabCount = await Lab.countDocuments({ isApproved: true });

    // Recent bookings
    const recentBookings = await Booking.find()
      .populate('patientId', 'name')
      .populate('labId', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    return res.status(200).json({
      success: true,
      data: {
        totalBookings,
        grossRevenue,
        platformCommission,
        labEarnings,
        patientCount,
        labCount,
        approvedLabCount,
        recentBookings
      }
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Approve or suspend a lab partner
 */
const approveOrSuspendLab = async (req, res) => {
  try {
    const { approve } = req.body; // boolean
    const lab = await Lab.findByIdAndUpdate(
      req.params.id,
      { isApproved: approve },
      { new: true }
    );

    if (!lab) {
      return res.status(404).json({ success: false, message: 'Lab not found' });
    }

    return res.status(200).json({
      success: true,
      message: `Lab has been ${approve ? 'approved' : 'suspended'} successfully.`,
      data: lab
    });
  } catch (error) {
    console.error('Approve lab error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Onboard a new lab partner (creates both User credential and Lab profile)
 */
const onboardNewLab = async (req, res) => {
  try {
    const { name, email, password, phone, address, lat, lng, description, logo, banner, workingHours } = req.body;

    if (!name || !email || !password || !address || !lat || !lng) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    // Check if email already registered
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    // 1. Create User
    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: 'lab',
      isVerified: true
    });

    // 2. Create Lab details
    const lab = await Lab.create({
      userId: user._id,
      name,
      address,
      description: description || '',
      logo: logo || '',
      banner: banner || '',
      workingHours: workingHours || { open: '08:00', close: '17:00' },
      location: {
        type: 'Point',
        coordinates: [parseFloat(lng), parseFloat(lat)]
      },
      isApproved: true // Auto-approved when onboarded by admin
    });

    return res.status(201).json({
      success: true,
      message: 'Lab partner onboarded successfully',
      data: {
        userId: user._id,
        labId: lab._id,
        name: lab.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Onboard lab error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Trigger lab payout settlement
 */
const triggerPayout = async (req, res) => {
  try {
    const { labId, amount, periodStart, periodEnd } = req.body;

    if (!labId || !amount || !periodStart || !periodEnd) {
      return res.status(400).json({ success: false, message: 'All payout fields are required' });
    }

    const lab = await Lab.findById(labId);
    if (!lab) {
      return res.status(404).json({ success: false, message: 'Lab not found' });
    }

    const payout = await Payout.create({
      labId,
      amount,
      periodStart: new Date(periodStart),
      periodEnd: new Date(periodEnd),
      status: 'pending'
    });

    return res.status(201).json({
      success: true,
      message: 'Payout record created successfully',
      data: payout
    });
  } catch (error) {
    console.error('Trigger payout error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Add test to master catalog (admin)
 */
const createTestMaster = async (req, res) => {
  try {
    const { name, category, description, preparation, sampleType, turnaroundTime } = req.body;
    
    if (!name || !category) {
      return res.status(400).json({ success: false, message: 'Name and category are required' });
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    
    // Check slug collision
    const existing = await Test.findOne({ slug });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Test with similar name already exists' });
    }

    const test = await Test.create({
      name,
      slug,
      category,
      description,
      preparation,
      sampleType,
      turnaroundTime
    });

    return res.status(201).json({ success: true, message: 'Test added to master catalogue', data: test });
  } catch (error) {
    console.error('Create master test error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Update test in master catalog (admin)
 */
const updateTestMaster = async (req, res) => {
  try {
    const test = await Test.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' });
    }
    return res.status(200).json({ success: true, message: 'Master test updated successfully', data: test });
  } catch (error) {
    console.error('Update master test error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getStats,
  approveOrSuspendLab,
  onboardNewLab,
  triggerPayout,
  createTestMaster,
  updateTestMaster
};
