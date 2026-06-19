const mongoose = require('mongoose');

const PayoutSchema = new mongoose.Schema({
  labId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lab',
    required: true
  },
  amount: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'paid'],
    default: 'pending'
  },
  invoiceUrl: { type: String, default: '' },
  transactionId: { type: String, default: '' },
  periodStart: { type: Date, required: true },
  periodEnd: { type: Date, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Payout', PayoutSchema);
