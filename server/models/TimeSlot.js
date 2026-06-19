const mongoose = require('mongoose');

const TimeSlotSchema = new mongoose.Schema({
  labId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lab',
    required: true
  },
  dayOfWeek: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    required: true
  },
  startTime: { type: String, required: true }, // e.g., "08:00"
  endTime: { type: String, required: true },   // e.g., "09:00"
  maxBookings: { type: Number, default: 5 }
}, { timestamps: true });

// Avoid duplicate slots for the same lab at the same time on the same day
TimeSlotSchema.index({ labId: 1, dayOfWeek: 1, startTime: 1, endTime: 1 }, { unique: true });

module.exports = mongoose.model('TimeSlot', TimeSlotSchema);
