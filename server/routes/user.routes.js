const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// Get current profile
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    return res.status(200).json({ success: true, data: user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Update profile info
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (email) user.email = email;

    await user.save();
    return res.status(200).json({ success: true, message: 'Profile updated', data: user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Add family member
router.post('/family', protect, async (req, res) => {
  try {
    const { name, age, gender, relation } = req.body;
    
    if (!name || !age || !gender || !relation) {
      return res.status(400).json({ success: false, message: 'All family member fields are required' });
    }

    const user = await User.findById(req.user._id);
    user.familyMembers.push({ name, age, gender, relation });
    await user.save();

    return res.status(201).json({ success: true, message: 'Family member added', data: user.familyMembers });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Remove family member
router.delete('/family/:memberId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.familyMembers = user.familyMembers.filter(m => m._id.toString() !== req.params.memberId);
    await user.save();

    return res.status(200).json({ success: true, message: 'Family member removed', data: user.familyMembers });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
