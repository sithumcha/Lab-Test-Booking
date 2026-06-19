const mongoose = require('mongoose');

const LabTestSchema = new mongoose.Schema({
  labId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lab',
    required: true
  },
  testId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Test',
    required: true
  },
  price: { type: Number, required: true },
  isAvailable: { type: Boolean, default: true }
}, { timestamps: true });

// Avoid duplicate test catalog records for the same lab
LabTestSchema.index({ labId: 1, testId: 1 }, { unique: true });

module.exports = mongoose.model('LabTest', LabTestSchema);
