const express = require('express');
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
  getLabBookings,
  deleteBooking,
  removeTestFromBooking
} = require('../controllers/booking.controller');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const Booking = require('../models/Booking');
const Agent = require('../models/Agent');

// All booking routes require authentication
router.use(protect);

router.post('/', authorize('patient'), createBooking);
router.get('/my', authorize('patient'), getMyBookings);
router.get('/:id', getBookingById);
router.delete('/:id', deleteBooking);
router.delete('/:id/tests/:testId', authorize('patient'), removeTestFromBooking);
router.put('/:id/status', authorize('lab', 'admin'), updateBookingStatus);
router.put('/:id/cancel', cancelBooking);
router.get('/lab/:labId', authorize('lab', 'admin'), getLabBookings);

// GET /api/bookings/track/:id - retrieve live coordinates of the assigned agent
router.get('/track/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (!booking.agentId) {
      return res.status(400).json({ success: false, message: 'No sample collection agent has been assigned to this booking yet' });
    }

    const agent = await Agent.findById(booking.agentId).select('name phone currentLocation status');
    if (!agent) {
      return res.status(404).json({ success: false, message: 'Agent details not found' });
    }

    return res.status(200).json({
      success: true,
      data: {
        bookingId: booking._id,
        bookingStatus: booking.bookingStatus,
        agent
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
