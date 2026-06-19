const express = require('express');
const router = express.Router();
const {
  initiatePayment,
  payhereNotify,
  getPaymentStatus
} = require('../controllers/payment.controller');
const { protect } = require('../middleware/auth');

// Public Webhook callback from PayHere (NO AUTHENTICATION)
router.post('/notify', payhereNotify);

// Protected Patient endpoints
router.post('/initiate', protect, initiatePayment);
router.get('/:bookingId', protect, getPaymentStatus);

module.exports = router;
