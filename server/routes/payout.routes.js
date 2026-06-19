const express = require('express');
const router = express.Router();
const Payout = require('../models/Payout');
const Lab = require('../models/Lab');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

// Get payout details
router.get('/', protect, authorize('admin', 'lab'), async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'lab') {
      const lab = await Lab.findOne({ userId: req.user._id });
      if (!lab) {
        return res.status(404).json({ success: false, message: 'Lab profile not found for this account' });
      }
      filter.labId = lab._id;
    }

    const payouts = await Payout.find(filter)
      .populate('labId', 'name address')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: payouts.length, data: payouts });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
