const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  familyMemberId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null
  },
  patientName: {
    type: String
  },
  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    default: null
  },
  labId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lab',
    required: true
  },
  tests: [{
    testId: { type: mongoose.Schema.Types.ObjectId, ref: 'Test', required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true }
  }],
  totalAmount: { type: Number, required: true },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  bookingStatus: {
    type: String,
    enum: ['pending', 'approved', 'assigned', 'collected', 'processing', 'completed', 'cancelled'],
    default: 'pending'
  },
  collectionType: {
    type: String,
    enum: ['home', 'walk-in'],
    default: 'walk-in'
  },
  appointmentDate: { type: Date, required: true },
  timeSlot: { type: String, required: true },
  address: {
    street: { type: String },
    city: { type: String },
    landmark: { type: String }
  },
  location: {
    lat: { type: Number },
    lng: { type: Number }
  },
  agentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Agent',
    default: null
  },
  resultId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Result',
    default: null
  },
  paymentDetails: {
    payherePaymentId: { type: String },
    paymentMethod: { type: String },
    statusCode: { type: Number },
    statusMessage: { type: String }
  },
  isReviewed: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model('Booking', BookingSchema);
