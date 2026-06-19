const express = require('express');
const router = express.Router();
const {
  getLabs,
  getLabProfile,
  getLabTests,
  getLabSlots,
  updateLabProfile,
  updateLabTests,
  updateLabSlots,
  getResolvedMapLink,
  getLabAgents
} = require('../controllers/lab.controller');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { onboardNewLab } = require('../controllers/admin.controller');
const { handleUpload } = require('../middleware/upload');

// Public routes
router.get('/', getLabs);
router.get('/resolve-map-link', getResolvedMapLink);
router.get('/:id', getLabProfile);
router.get('/:id/tests', getLabTests);
router.get('/:id/slots', getLabSlots);
router.get('/:id/agents', protect, getLabAgents);

// Protected routes
router.post('/', protect, authorize('admin'), onboardNewLab);
router.post('/upload-image', protect, authorize('admin', 'lab'), handleUpload('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file uploaded' });
    }
    const imageUrl = req.file.cloudinaryUrl || `/uploads/${req.file.filename}`;
    return res.status(200).json({ success: true, url: imageUrl });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});
router.put('/:id', protect, authorize('lab', 'admin'), updateLabProfile);
router.post('/:id/upload-image', protect, authorize('lab', 'admin'), handleUpload('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file uploaded' });
    }
    const imageUrl = req.file.cloudinaryUrl || `/uploads/${req.file.filename}`;
    return res.status(200).json({ success: true, url: imageUrl });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});
router.put('/:id/tests', protect, authorize('lab', 'admin'), updateLabTests);
router.put('/:id/slots', protect, authorize('lab', 'admin'), updateLabSlots);

module.exports = router;
