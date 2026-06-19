const mongoose = require('mongoose');

const CollectionZoneSchema = new mongoose.Schema({
  labId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lab',
    required: true
  },
  zoneName: { type: String, required: true },
  location: {
    type: {
      type: String,
      enum: ['Polygon'],
      default: 'Polygon'
    },
    coordinates: {
      type: [[[Number]]], // [[[lng, lat], [lng, lat], ...]]
      required: true
    }
  },
  fee: { type: Number, required: true }
}, { timestamps: true });

CollectionZoneSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('CollectionZone', CollectionZoneSchema);
