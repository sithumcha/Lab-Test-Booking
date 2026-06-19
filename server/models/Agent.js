const mongoose = require('mongoose');

const AgentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  labId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lab',
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'busy'],
    default: 'active'
  },
  currentLocation: {
    lat: { type: Number, default: 6.9271 }, // default to Colombo lat
    lng: { type: Number, default: 79.8612 } // default to Colombo lng
  }
}, { timestamps: true });

module.exports = mongoose.model('Agent', AgentSchema);
