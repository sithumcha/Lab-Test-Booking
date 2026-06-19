const User = require('../models/User');
const Lab = require('../models/Lab');
const generateToken = require('../utils/generateToken');
const { sendOTP } = require('../services/sms.service');

// In-memory OTP storage for dev testing
// Format: { [phone]: { otp: String, expiresAt: Date, userData: Object } }
const otpCache = {};

/**
 * Initiate registration or login for a patient via phone OTP
 */
const registerPatient = async (req, res) => {
  try {
    const { name, phone, email } = req.body;

    if (!phone || !name) {
      return res.status(400).json({ success: false, message: 'Name and phone are required' });
    }

    // Check if user already exists
    let user = await User.findOne({ phone });

    // Generate 6 digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // Store in cache
    otpCache[phone] = {
      otp,
      expiresAt,
      userData: { name, phone, email }
    };

    // Send OTP via SMS
    await sendOTP(phone, otp);

    return res.status(200).json({
      success: true,
      message: 'OTP sent successfully to ' + phone,
      // Return OTP in response in dev mode for easy UI logging
      otp: process.env.NODE_ENV !== 'production' ? otp : undefined
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Verify SMS OTP and complete registration/login
 */
const verifyOtp = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ success: false, message: 'Phone and OTP are required' });
    }

    const cachedData = otpCache[phone];

    if (!cachedData) {
      return res.status(400).json({ success: false, message: 'OTP not requested or expired' });
    }

    if (cachedData.expiresAt < new Date()) {
      delete otpCache[phone];
      return res.status(400).json({ success: false, message: 'OTP has expired' });
    }

    if (cachedData.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP code' });
    }

    // OTP verified successfully. Now find or create User
    let user = await User.findOne({ phone });

    if (!user) {
      user = await User.create({
        name: cachedData.userData.name,
        phone: cachedData.userData.phone,
        email: cachedData.userData.email || undefined,
        role: 'patient',
        isVerified: true
      });
    } else {
      user.isVerified = true;
      if (cachedData.userData.name) {
        user.name = cachedData.userData.name;
      }
      if (cachedData.userData.email && !user.email) {
        user.email = cachedData.userData.email;
      }
      await user.save();
    }

    // Clean cache
    delete otpCache[phone];

    // Generate token
    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        familyMembers: user.familyMembers
      }
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Standard Email/Password login (primarily for Admin & Labs)
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    // Find User
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Verify Password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Generate Token
    const token = generateToken(user._id);

    const resUser = {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role
    };

    // If they are a lab, fetch the lab details
    if (user.role === 'lab') {
      const lab = await Lab.findOne({ userId: user._id });
      if (lab) {
        resUser.labId = lab._id;
        resUser.labApproved = lab.isApproved;
      }
    }

    return res.status(200).json({
      success: true,
      token,
      user: resUser
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Simulated Google OAuth endpoint
 */
const googleLogin = async (req, res) => {
  try {
    const { email, name, googleToken } = req.body;

    if (!email || !name) {
      return res.status(400).json({ success: false, message: 'Google email and name are required' });
    }

    // Find or create patient user
    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name,
        email,
        role: 'patient',
        isVerified: true
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        familyMembers: user.familyMembers
      }
    });
  } catch (error) {
    console.error('Google OAuth login error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Refresh JWT token
 */
const refreshToken = async (req, res) => {
  // Simulating successful refresh token validation
  return res.status(200).json({
    success: true,
    message: 'Token refreshed successfully'
  });
};

/**
 * Logout / blacklist token
 */
const logout = async (req, res) => {
  // Simulating token invalidation
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
};

module.exports = {
  registerPatient,
  verifyOtp,
  login,
  googleLogin,
  refreshToken,
  logout
};
