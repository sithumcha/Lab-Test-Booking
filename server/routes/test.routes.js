const express = require('express');
const router = express.Router();
const Test = require('../models/Test');
const LabTest = require('../models/LabTest');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { createTestMaster, updateTestMaster } = require('../controllers/admin.controller');

// GET /api/tests - search and retrieve all tests
router.get('/', async (req, res) => {
  try {
    const { search, category } = req.query;
    const query = {};

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    if (category) {
      query.category = category;
    }

    const tests = await Test.find(query);
    return res.status(200).json({ success: true, count: tests.length, data: tests });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/tests/categories - fetch unique test categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await Test.distinct('category');
    return res.status(200).json({ success: true, data: categories });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/tests/:slug - fetch test profile + labs offering this test
router.get('/:slug', async (req, res) => {
  try {
    const test = await Test.findOne({ slug: req.params.slug });
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' });
    }

    // Find all labs offering this test
    const labOfferings = await LabTest.find({ testId: test._id, isAvailable: true })
      .populate({
        path: 'labId',
        select: 'name logo address location rating reviewsCount'
      });

    return res.status(200).json({
      success: true,
      data: {
        test,
        labs: labOfferings.map(lo => ({
          lab: lo.labId,
          price: lo.price
        }))
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Admin management endpoints (delegated to admin controller)
router.post('/', protect, authorize('admin'), createTestMaster);
router.put('/:id', protect, authorize('admin'), updateTestMaster);

module.exports = router;
