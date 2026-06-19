const mongoose = require('mongoose');

const TestSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  category: { type: String, required: true },
  description: { type: String, default: '' },
  preparation: { type: String, default: 'None' }, // e.g. "Fasting for 12 hours"
  sampleType: { type: String, default: 'Blood' }, // e.g. "Blood", "Urine"
  turnaroundTime: { type: String, default: '24 Hours' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Test', TestSchema);
