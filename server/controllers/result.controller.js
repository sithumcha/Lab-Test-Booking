const Result = require('../models/Result');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Lab = require('../models/Lab');
const { sendResultReadyAlert } = require('../services/notification.service');

/**
 * Lab partner uploads patient result PDF
 */
const uploadResult = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { notes } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Verify authorized lab
    const lab = await Lab.findOne({ userId: req.user._id });
    if (!lab || booking.labId.toString() !== lab._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to upload results for this booking' });
    }

    // Verify payment status
    if (booking.paymentStatus !== 'paid') {
      return res.status(400).json({ success: false, message: 'Cannot upload result. This booking has not been paid yet.' });
    }

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF result file' });
    }

    // Cloudinary URL or local relative path serving
    const pdfUrl = req.file.cloudinaryUrl || `/uploads/${req.file.filename}`;

    let parsedMetrics = {};
    if (req.body.metrics) {
      try {
        parsedMetrics = typeof req.body.metrics === 'string' ? JSON.parse(req.body.metrics) : req.body.metrics;
      } catch (err) {
        console.error('Error parsing metrics:', err);
      }
    }

    // Create Result entry
    const result = await Result.create({
      bookingId: booking._id,
      patientId: booking.patientId,
      labId: booking.labId,
      pdfUrl,
      notes: notes || '',
      metrics: parsedMetrics
    });

    // Update booking status
    booking.bookingStatus = 'completed';
    booking.resultId = result._id;
    await booking.save();

    // Notify patient
    const patient = await User.findById(booking.patientId);
    if (patient) {
      await sendResultReadyAlert(booking, patient);
    }

    return res.status(201).json({
      success: true,
      message: 'Result uploaded and booking completed successfully',
      data: result
    });
  } catch (error) {
    console.error('Upload result error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get result details for a booking
 */
const getResultByBookingId = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Access control check
    const isPatient = booking.patientId.toString() === req.user._id.toString();
    
    let isAssociatedLab = false;
    if (req.user.role === 'lab') {
      const lab = await Lab.findOne({ userId: req.user._id });
      if (lab && booking.labId.toString() === lab._id.toString()) {
        isAssociatedLab = true;
      }
    }
    
    const isAdmin = req.user.role === 'admin';

    if (!isPatient && !isAssociatedLab && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to access these results' });
    }

    const result = await Result.findOne({ bookingId });
    if (!result) {
      return res.status(404).json({ success: false, message: 'Results have not been uploaded yet' });
    }

    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('Get result error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Re-upload/correct existing result document
 */
const updateResult = async (req, res) => {
  try {
    const { id } = req.params; // Result database id
    const { notes } = req.body;

    const result = await Result.findById(id);
    if (!result) {
      return res.status(404).json({ success: false, message: 'Result record not found' });
    }

    // Auth check
    const lab = await Lab.findOne({ userId: req.user._id });
    if (!lab || result.labId.toString() !== lab._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit these results' });
    }

    if (req.file) {
      result.pdfUrl = req.file.cloudinaryUrl || `/uploads/${req.file.filename}`;
    }
    
    if (notes !== undefined) {
      result.notes = notes;
    }

    await result.save();

    return res.status(200).json({
      success: true,
      message: 'Result updated successfully',
      data: result
    });
  } catch (error) {
    console.error('Update result error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  uploadResult,
  getResultByBookingId,
  updateResult
};
