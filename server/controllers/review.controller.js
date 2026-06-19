const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Lab = require('../models/Lab');
const mongoose = require('mongoose');

/**
 * Submit a new lab review
 */
const createReview = async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;
    const patientId = req.user._id;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Please provide a valid rating between 1 and 5' });
    }

    // Check if booking exists and belongs to the patient
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.patientId.toString() !== patientId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to review this booking' });
    }

    // Ensure the booking is completed
    if (booking.bookingStatus !== 'completed') {
      return res.status(400).json({ success: false, message: 'Can only review completed bookings' });
    }

    // Ensure booking isn't already reviewed
    if (booking.isReviewed) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this booking' });
    }

    // Create the review
    const review = await Review.create({
      bookingId: booking._id,
      patientId: patientId,
      labId: booking.labId,
      rating,
      comment: comment || ''
    });

    // Mark booking as reviewed
    booking.isReviewed = true;
    await booking.save();

    // Recalculate Lab's average rating
    const lab = await Lab.findById(booking.labId);
    if (lab) {
      const stats = await Review.aggregate([
        { $match: { labId: new mongoose.Types.ObjectId(booking.labId) } },
        { 
          $group: {
            _id: '$labId',
            avgRating: { $avg: '$rating' },
            count: { $sum: 1 }
          }
        }
      ]);

      if (stats.length > 0) {
        // Round to 1 decimal place
        lab.rating = Math.round(stats[0].avgRating * 10) / 10;
        lab.reviewsCount = stats[0].count;
      } else {
        lab.rating = rating;
        lab.reviewsCount = 1;
      }
      await lab.save();
    }

    return res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: review
    });
  } catch (error) {
    console.error('Create review error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this booking' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get reviews for a lab
 */
const getLabReviews = async (req, res) => {
  try {
    const { labId } = req.params;
    
    const reviews = await Review.find({ labId })
      .populate('patientId', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createReview,
  getLabReviews
};
