const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Booking = require('../models/Booking');
const jwt = require('jsonwebtoken');

// Public: Get list of doctors
exports.getDoctorsList = async (req, res) => {
  try {
    const doctors = await Doctor.find({ isActive: true }).select('name specialization hospital');
    res.status(200).json({ success: true, data: doctors });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Public: Register Doctor
exports.registerDoctor = async (req, res) => {
  try {
    const { name, email, password, specialization, slmcNumber, hospital, contactNumber } = req.body;

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }

    // Check if slmc exists
    let doc = await Doctor.findOne({ slmcNumber });
    if (doc) {
      return res.status(400).json({ success: false, message: 'SLMC Number already registered' });
    }

    // Create User
    user = await User.create({
      name,
      email,
      password,
      role: 'doctor',
      phone: contactNumber
    });

    // Create Doctor Profile
    const doctor = await Doctor.create({
      userId: user._id,
      name,
      specialization,
      slmcNumber,
      hospital,
      contactNumber
    });

    res.status(201).json({
      success: true,
      message: 'Doctor registered successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Private: Doctor Dashboard (Get referred bookings)
exports.getDoctorDashboard = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    // Find all bookings referred by this doctor
    const bookings = await Booking.find({ referredBy: doctor._id })
      .populate('patientId', 'name email phone')
      .populate('labId', 'name')
      .populate('tests.testId', 'name')
      .populate('resultId')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      data: {
        doctor,
        bookings
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
