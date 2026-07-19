const express = require('express');
const router = express.Router();
const {
  uploadResult,
  getResultByBookingId,
  updateResult
} = require('../controllers/result.controller');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { handleUpload } = require('../middleware/upload');

const { getPatientTrends } = require('../controllers/trend.controller');

// All result operations require authentication
router.use(protect);

router.get('/trends/patient', getPatientTrends);
router.post('/:bookingId', authorize('lab', 'admin'), handleUpload('pdf'), uploadResult);
router.get('/:bookingId', getResultByBookingId);
router.put('/:id', authorize('lab', 'admin'), handleUpload('pdf'), updateResult);

module.exports = router;
