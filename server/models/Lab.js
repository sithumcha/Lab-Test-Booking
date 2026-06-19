const mongoose = require('mongoose');

const LabSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  name: { type: String, required: true },
  logo: { type: String, default: '' },
  banner: { type: String, default: '' },
  description: { type: String, default: '' },
  address: { type: String, required: true },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  isApproved: { type: Boolean, default: false },
  workingHours: {
    open: { type: String, default: '08:00' },
    close: { type: String, default: '17:00' }
  },
  rating: { type: Number, default: 0 },
  reviewsCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

// Create 2dsphere index for location-based search
LabSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Lab', LabSchema);
