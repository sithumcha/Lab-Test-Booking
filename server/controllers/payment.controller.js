const Booking = require('../models/Booking');
const User = require('../models/User');
const { getCheckoutParams, verifyWebhookSignature } = require('../services/payhere.service');
const { sendBookingConfirmation } = require('../services/notification.service');

/**
 * Initiate checkout parameter dictionary for PayHere front-end form trigger
 */
const initiatePayment = async (req, res) => {
  try {
    const { bookingId } = req.body;
    
    if (!bookingId) {
      return res.status(400).json({ success: false, message: 'Booking ID is required' });
    }

    const booking = await Booking.findById(bookingId).populate('patientId');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking reference not found' });
    }

    // Check ownership
    if (booking.patientId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Generate PayHere Checkout parameters
    const checkoutParams = getCheckoutParams({
      bookingId: booking._id.toString(),
      amount: booking.totalAmount,
      patientName: booking.patientId.name,
      email: booking.patientId.email,
      phone: booking.patientId.phone,
      address: booking.address ? `${booking.address.street}, ${booking.address.city}` : ''
    });

    return res.status(200).json({
      success: true,
      data: checkoutParams
    });
  } catch (error) {
    console.error('Initiate payment error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PayHere notify webhook handler
 */
const payhereNotify = async (req, res) => {
  try {
    console.log('[PAYHERE WEBHOOK] Received payload:', req.body);

    const isValid = verifyWebhookSignature(req.body);
    if (!isValid) {
      console.warn('[PAYHERE WEBHOOK] Invalid signature signature verification failed.');
      return res.status(400).send('Invalid Signature');
    }

    const { order_id, payment_id, method, status_code, status_message } = req.body;
    
    const booking = await Booking.findById(order_id);
    if (!booking) {
      console.warn('[PAYHERE WEBHOOK] Booking not found:', order_id);
      return res.status(404).send('Booking not found');
    }

    if (parseInt(status_code) === 2) {
      // Payment successful
      booking.paymentStatus = 'paid';
      booking.paymentDetails = {
        payherePaymentId: payment_id,
        paymentMethod: method,
        statusCode: parseInt(status_code),
        statusMessage: status_message
      };

      await booking.save();
      
      // Send alerts
      const patient = await User.findById(booking.patientId);
      if (patient) {
        await sendBookingConfirmation(booking, patient);
      }

      console.log(`[PAYHERE WEBHOOK] Booking ${order_id} marked as PAID.`);
    } else {
      // Payment failed/refunded/etc.
      booking.paymentStatus = 'failed';
      booking.paymentDetails = {
        payherePaymentId: payment_id,
        paymentMethod: method,
        statusCode: parseInt(status_code),
        statusMessage: status_message
      };
      await booking.save();
      console.log(`[PAYHERE WEBHOOK] Booking ${order_id} marked as FAILED. Status code: ${status_code}`);
    }

    return res.status(200).send('OK');
  } catch (error) {
    console.error('PayHere webhook handling error:', error);
    res.status(500).send('Server Error');
  }
};

/**
 * Get payment status for a booking
 */
const getPaymentStatus = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    return res.status(200).json({
      success: true,
      data: {
        bookingId: booking._id,
        paymentStatus: booking.paymentStatus,
        totalAmount: booking.totalAmount
      }
    });
  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  initiatePayment,
  payhereNotify,
  getPaymentStatus
};
