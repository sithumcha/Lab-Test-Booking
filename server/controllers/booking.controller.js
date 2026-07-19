const Booking = require('../models/Booking');
const LabTest = require('../models/LabTest');
const User = require('../models/User');
const Agent = require('../models/Agent');
const Lab = require('../models/Lab');
const { getMatchingZone } = require('../services/geocode.service');
const { sendBookingConfirmation, sendAgentDispatchedAlert } = require('../services/notification.service');

/**
 * Create a new booking
 */
const createBooking = async (req, res) => {
  try {
    const {
      labId,
      tests, // Array of testIds
      collectionType,
      appointmentDate,
      timeSlot,
      address,
      location,
      familyMemberId,
      patientName,
      referredBy
    } = req.body;

    if (!labId || !tests || !tests.length || !appointmentDate || !timeSlot) {
      return res.status(400).json({ success: false, message: 'All booking fields are required' });
    }

    // Check lab
    const lab = await Lab.findById(labId);
    if (!lab) {
      return res.status(404).json({ success: false, message: 'Lab not found' });
    }

    // Fetch primary user
    const primaryUser = await User.findById(req.user._id);
    const finalPatientName = patientName || (primaryUser ? primaryUser.name : 'Unknown');

    // Resolve test pricing
    let subtotal = 0;
    const resolvedTests = [];

    for (const testId of tests) {
      const labTest = await LabTest.findOne({ labId, testId }).populate('testId');
      if (!labTest || !labTest.isAvailable) {
        return res.status(400).json({ 
          success: false, 
          message: `One of the tests (${testId}) is not available at this lab.` 
        });
      }
      subtotal += labTest.price;
      resolvedTests.push({
        testId: labTest.testId._id,
        name: labTest.testId.name,
        price: labTest.price
      });
    }

    // Calculate Home Collection fee
    let collectionFee = 0;
    if (collectionType === 'home') {
      if (!address || !location || !location.lat || !location.lng) {
        return res.status(400).json({ 
          success: false, 
          message: 'Home address and geographic coordinates are required for home collection' 
        });
      }

      // Query zone match
      const matchedZone = await getMatchingZone(labId, location);
      if (!matchedZone) {
        return res.status(400).json({ 
          success: false, 
          message: 'Selected location is outside this lab\'s collection boundaries' 
        });
      }
      collectionFee = matchedZone.fee;
    }

    const totalAmount = subtotal + collectionFee;

    // Create booking (initially pending payment)
    const booking = await Booking.create({
      patientId: req.user._id,
      familyMemberId: familyMemberId || null,
      patientName: finalPatientName,
      labId,
      tests: resolvedTests,
      totalAmount,
      paymentStatus: 'pending',
      bookingStatus: 'pending',
      collectionType,
      appointmentDate: new Date(appointmentDate),
      timeSlot,
      address: collectionType === 'home' ? address : undefined,
      location: collectionType === 'home' ? location : undefined,
      totalAmount,
      referredBy: referredBy || null
    });

    return res.status(201).json({
      success: true,
      message: 'Booking initialized successfully',
      data: booking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get current patient's bookings
 */
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ patientId: req.user._id })
      .populate('labId', 'name address workingHours userId')
      .populate('agentId', 'name phone')
      .populate('resultId')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    console.error('Get my bookings error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get details of a single booking
 */
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('labId', 'name address workingHours location')
      .populate('agentId', 'name phone currentLocation')
      .populate('patientId', 'name email phone');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Access control check
    const isPatient = booking.patientId._id.toString() === req.user._id.toString();
    
    let isAssociatedLab = false;
    if (req.user.role === 'lab') {
      const lab = await Lab.findOne({ userId: req.user._id });
      if (lab && booking.labId._id.toString() === lab._id.toString()) {
        isAssociatedLab = true;
      }
    }

    const isAdmin = req.user.role === 'admin';

    if (!isPatient && !isAssociatedLab && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this booking' });
    }

    return res.status(200).json({ success: true, data: booking });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Update booking status and details (called by labs or admins)
 */
const updateBookingStatus = async (req, res) => {
  try {
    const { bookingStatus, paymentStatus, agentId } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Verify authorized lab
    if (req.user.role === 'lab') {
      const lab = await Lab.findOne({ userId: req.user._id });
      if (!lab || booking.labId.toString() !== lab._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to manage this booking' });
      }
    }

    if (bookingStatus) {
      booking.bookingStatus = bookingStatus;
      
      // If agent is assigned
      if (bookingStatus === 'assigned' && agentId) {
        booking.agentId = agentId;
        
        // Mark agent as busy
        await Agent.findByIdAndUpdate(agentId, { status: 'busy' });

        // Dispatch notifications
        const patient = await User.findById(booking.patientId);
        const agent = await Agent.findById(agentId);
        if (patient && agent) {
          await sendAgentDispatchedAlert(booking, agent, patient);
        }
      }

      // If status is collected or completed, return agent to active state
      if (['collected', 'completed', 'cancelled'].includes(bookingStatus) && booking.agentId) {
        await Agent.findByIdAndUpdate(booking.agentId, { status: 'active' });
      }
    }

    if (paymentStatus) {
      booking.paymentStatus = paymentStatus;
    }

    await booking.save();
    return res.status(200).json({ success: true, message: 'Booking status updated successfully', data: booking });
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Cancel booking (called by patient/lab/admin)
 */
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Access check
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
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking' });
    }

    // Cancel order
    booking.bookingStatus = 'cancelled';
    if (booking.agentId) {
      await Agent.findByIdAndUpdate(booking.agentId, { status: 'active' });
    }
    await booking.save();

    return res.status(200).json({ success: true, message: 'Booking cancelled successfully', data: booking });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get all bookings for a lab (lab partner dashboard)
 */
const getLabBookings = async (req, res) => {
  try {
    let labId = req.params.labId;

    // Security check: if role is lab, make sure it matches their logged in labId
    if (req.user.role === 'lab') {
      const lab = await Lab.findOne({ userId: req.user._id });
      if (!lab || lab._id.toString() !== labId) {
        return res.status(403).json({ success: false, message: 'Not authorized to access this lab\'s bookings' });
      }
    }

    const { status } = req.query;
    const filter = { labId };
    if (status) {
      filter.bookingStatus = status;
    }

    const bookings = await Booking.find(filter)
      .populate('patientId', 'name phone email')
      .populate('agentId', 'name phone')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    console.error('Get lab bookings error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Delete booking (only by patient who created it)
 */
const deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Only allow the patient who created the booking to delete it
    if (booking.patientId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this booking' });
    }

    await Booking.findByIdAndDelete(req.params.id);

    return res.status(200).json({ success: true, message: 'Booking deleted successfully' });
  } catch (error) {
    console.error('Delete booking error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Remove a specific test from an existing booking (before payment)
 */
const removeTestFromBooking = async (req, res) => {
  try {
    const { id, testId } = req.params;
    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this booking' });
    }

    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Cannot modify a paid booking' });
    }

    const testIndex = booking.tests.findIndex(t => t._id.toString() === testId);
    if (testIndex === -1) {
      return res.status(404).json({ success: false, message: 'Test not found in this booking' });
    }

    // If it's the last test, delete the entire booking
    if (booking.tests.length === 1) {
      await Booking.findByIdAndDelete(id);
      return res.status(200).json({ success: true, deletedBooking: true, message: 'Booking deleted because all tests were removed' });
    }

    const testToRemove = booking.tests[testIndex];
    
    // Deduct price
    booking.totalAmount -= testToRemove.price;
    // Remove from array
    booking.tests.splice(testIndex, 1);

    await booking.save();

    return res.status(200).json({ success: true, deletedBooking: false, data: booking });
  } catch (error) {
    console.error('Remove test error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
  getLabBookings,
  deleteBooking,
  removeTestFromBooking
};
