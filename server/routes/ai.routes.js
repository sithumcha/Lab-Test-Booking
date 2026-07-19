const express = require('express');
const { analyzeReport, analyzeSymptoms } = require('../controllers/ai.controller');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

const router = express.Router();

router.post('/analyze-report', protect, authorize('patient'), analyzeReport);
router.post('/symptoms', protect, analyzeSymptoms);

module.exports = router;
