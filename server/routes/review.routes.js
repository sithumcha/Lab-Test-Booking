const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Lab = require('../models/Lab');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

// GET /api/reviews/lab/:labId - retrieve reviews for a lab
router.get('/lab/:labId', async (req, res) => {
  try {
    const reviews = await Review.find({ labId: req.params.labId })
      .populate('patientId', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/reviews - submit a new review (Patient only)
router.post('/', protect, authorize('patient'), async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;

    if (!bookingId || !rating) {
      return res.status(400).json({ success: false, message: 'Booking ID and rating are required' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking reference not found' });
    }

    // Check ownership
    if (booking.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to review this booking' });
    }

    // Verify booking is completed
    if (booking.bookingStatus !== 'completed') {
      return res.status(400).json({ success: false, message: 'You can only review completed test bookings' });
    }

    // Prevent duplicate review
    const existingReview = await Review.findOne({ bookingId });
    if (existingReview) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this booking' });
    }

    const review = await Review.create({
      bookingId,
      patientId: req.user._id,
      labId: booking.labId,
      rating,
      comment: comment || ''
    });

    await Booking.findByIdAndUpdate(bookingId, { isReviewed: true });

    // Recalculate Lab rating statistics
    const reviews = await Review.find({ labId: booking.labId });
    const reviewsCount = reviews.length;
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviewsCount;

    await Lab.findByIdAndUpdate(booking.labId, {
      rating: parseFloat(avgRating.toFixed(1)),
      reviewsCount
    });

    return res.status(201).json({ success: true, message: 'Review submitted successfully', data: review });
  } catch (error) {
    console.error('Review submission error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/reviews/:id/reply - lab replies to a review (Lab only)
router.put('/:id/reply', protect, authorize('lab'), async (req, res) => {
  try {
    const { reply } = req.body;
    if (!reply) {
      return res.status(400).json({ success: false, message: 'Reply content is required' });
    }

    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    // Verify authorized lab
    const lab = await Lab.findOne({ userId: req.user._id });
    if (!lab || review.labId.toString() !== lab._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to reply to this review' });
    }

    review.labReply = reply;
    await review.save();

    return res.status(200).json({ success: true, message: 'Reply added successfully', data: review });
  } catch (error) {
    console.error('Review reply error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/reviews/:id - delete a review (Admin or Lab)
router.delete('/:id', protect, authorize('admin', 'lab'), async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    if (req.user.role === 'lab') {
      const lab = await Lab.findOne({ userId: req.user._id });
      if (!lab || review.labId.toString() !== lab._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to delete this review' });
      }
    }

    const labId = review.labId;
    await Review.findByIdAndDelete(req.params.id);

    // Recalculate Lab rating statistics
    const reviews = await Review.find({ labId });
    const reviewsCount = reviews.length;
    const avgRating = reviewsCount > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviewsCount) : 0;

    await Lab.findByIdAndUpdate(labId, {
      rating: parseFloat(avgRating.toFixed(1)),
      reviewsCount
    });

    // Also update booking to not reviewed so patient can review again if needed? Or keep it true? Keep it true for now.

    return res.status(200).json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
