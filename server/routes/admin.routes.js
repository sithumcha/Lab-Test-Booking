const express = require('express');
const router = express.Router();
const {
  getStats,
  approveOrSuspendLab,
  triggerPayout
} = require('../controllers/admin.controller');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const User = require('../models/User');
const Booking = require('../models/Booking');

// Require admin authorization for all administrative endpoints
router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.put('/labs/:id/approve', approveOrSuspendLab);
router.post('/payouts', triggerPayout);

// GET /api/admin/bookings - list all bookings in the system
router.get('/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('patientId', 'name email phone')
      .populate('labId', 'name')
      .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/admin/users - list patient accounts
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'admin' } })
      .select('-password')
      .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/admin/users/:id/verify - toggle verification
router.put('/users/:id/verify', async (req, res) => {
  try {
    const { isVerified } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { isVerified }, { new: true }).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    return res.status(200).json({ success: true, message: 'User status updated', data: user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
