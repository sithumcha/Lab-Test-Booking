const Lab = require('../models/Lab');
const LabTest = require('../models/LabTest');
const TimeSlot = require('../models/TimeSlot');
const Review = require('../models/Review');
const Agent = require('../models/Agent');
const axios = require('axios');

/**
 * List all approved labs, optionally sorting by distance near lat/lng
 */
const getLabs = async (req, res) => {
  try {
    const { lat, lng } = req.query;
    let query = { isApproved: true };

    if (lat && lng) {
      // Find labs near the coordinate (max 50km = 50000m)
      query.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)] // [lng, lat]
          },
          $maxDistance: 50000
        }
      };
    }

    const labs = await Lab.find(query).populate('userId', 'name email phone');
    return res.status(200).json({ success: true, count: labs.length, data: labs });
  } catch (error) {
    console.error('Get labs error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get single lab profile details and reviews
 */
const getLabProfile = async (req, res) => {
  try {
    const lab = await Lab.findById(req.params.id);
    if (!lab) {
      return res.status(404).json({ success: false, message: 'Lab not found' });
    }

    const reviews = await Review.find({ labId: lab._id }).populate('patientId', 'name');

    return res.status(200).json({
      success: true,
      data: {
        lab,
        reviews
      }
    });
  } catch (error) {
    console.error('Get lab profile error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get test catalogue with pricing for a specific lab
 */
const getLabTests = async (req, res) => {
  try {
    const labTests = await LabTest.find({ labId: req.params.id })
      .populate('testId')
      .exec();

    // Reformat output for easier consumer usage
    const formatted = labTests.map(lt => ({
      labTestId: lt._id,
      testId: lt.testId ? lt.testId._id : null,
      name: lt.testId ? lt.testId.name : 'Unknown',
      slug: lt.testId ? lt.testId.slug : '',
      category: lt.testId ? lt.testId.category : 'General',
      preparation: lt.testId ? lt.testId.preparation : 'None',
      sampleType: lt.testId ? lt.testId.sampleType : 'Blood',
      turnaroundTime: lt.testId ? lt.testId.turnaroundTime : '24 Hours',
      description: lt.testId ? lt.testId.description : '',
      price: lt.price,
      isAvailable: lt.isAvailable
    }));

    return res.status(200).json({ success: true, count: formatted.length, data: formatted });
  } catch (error) {
    console.error('Get lab tests error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get scheduled time slots of a lab
 */
const getLabSlots = async (req, res) => {
  try {
    const slots = await TimeSlot.find({ labId: req.params.id });
    return res.status(200).json({ success: true, count: slots.length, data: slots });
  } catch (error) {
    console.error('Get lab slots error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Update profile details (called by lab staff or admin)
 */
const updateLabProfile = async (req, res) => {
  try {
    const { name, description, address, lat, lng, workingHours, logo, banner } = req.body;
    const lab = await Lab.findById(req.params.id);

    if (!lab) {
      return res.status(404).json({ success: false, message: 'Lab not found' });
    }

    // Authorization guard
    if (req.user.role === 'lab' && lab.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this lab' });
    }

    if (name) lab.name = name;
    if (description !== undefined) lab.description = description;
    if (address) lab.address = address;
    if (workingHours) lab.workingHours = workingHours;
    if (logo) lab.logo = logo;
    if (banner) lab.banner = banner;

    if (lat && lng) {
      lab.location = {
        type: 'Point',
        coordinates: [parseFloat(lng), parseFloat(lat)]
      };
    }

    await lab.save();
    return res.status(200).json({ success: true, message: 'Profile updated successfully', data: lab });
  } catch (error) {
    console.error('Update lab profile error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Upsert lab pricing catalogue
 */
const updateLabTests = async (req, res) => {
  try {
    const lab = await Lab.findById(req.params.id);
    if (!lab) {
      return res.status(404).json({ success: false, message: 'Lab not found' });
    }

    if (req.user.role === 'lab' && lab.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { tests } = req.body; // Expect array of { testId, price, isAvailable }
    if (!Array.isArray(tests)) {
      return res.status(400).json({ success: false, message: 'Tests must be an array' });
    }

    const testIds = tests.map(t => t.testId);
    await LabTest.deleteMany({ labId: lab._id, testId: { $nin: testIds } });

    const upsertPromises = tests.map(async (t) => {
      return LabTest.findOneAndUpdate(
        { labId: lab._id, testId: t.testId },
        { price: t.price, isAvailable: t.isAvailable ?? true },
        { upsert: true, new: true }
      );
    });

    await Promise.all(upsertPromises);

    return res.status(200).json({ success: true, message: 'Catalogue updated successfully' });
  } catch (error) {
    console.error('Update lab tests catalogue error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Update lab available slots
 */
const updateLabSlots = async (req, res) => {
  try {
    const lab = await Lab.findById(req.params.id);
    if (!lab) {
      return res.status(404).json({ success: false, message: 'Lab not found' });
    }

    if (req.user.role === 'lab' && lab.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { slots } = req.body; // Expect array of { dayOfWeek, startTime, endTime, maxBookings }
    if (!Array.isArray(slots)) {
      return res.status(400).json({ success: false, message: 'Slots must be an array' });
    }

    // Delete existing slots and re-write them
    await TimeSlot.deleteMany({ labId: lab._id });

    const newSlots = slots.map(s => ({
      labId: lab._id,
      dayOfWeek: s.dayOfWeek,
      startTime: s.startTime,
      endTime: s.endTime,
      maxBookings: s.maxBookings || 5
    }));

    await TimeSlot.insertMany(newSlots);

    return res.status(200).json({ success: true, message: 'Time slots updated successfully' });
  } catch (error) {
    console.error('Update slots error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Follow redirects for maps.app.goo.gl shortened links and return the final long Google Maps URL
 */
const getResolvedMapLink = async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) {
      return res.status(400).json({ success: false, message: 'URL query parameter is required' });
    }

    let resolvedUrl = url;
    try {
      // Fast path: get redirect headers without downloading the full page body
      const response = await axios.get(url, {
        maxRedirects: 0,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        },
        validateStatus: (status) => status >= 300 && status < 400
      });
      if (response.headers.location) {
        resolvedUrl = response.headers.location;
      }
    } catch (err) {
      if (err.response && err.response.headers && err.response.headers.location) {
        resolvedUrl = err.response.headers.location;
      } else {
        // Fallback: follow all redirects
        const response = await axios.get(url, {
          maxRedirects: 3
        });
        resolvedUrl = response.request.res.responseUrl || response.config.url;
      }
    }

    return res.status(200).json({ success: true, resolvedUrl });
  } catch (error) {
    console.error('Resolve link error:', error);
    return res.status(500).json({ success: false, message: 'Failed to resolve map URL' });
  }
};

/**
 * Get all agents for a laboratory
 */
const getLabAgents = async (req, res) => {
  try {
    const { id } = req.params; // labId
    const agents = await Agent.find({ labId: id });
    return res.status(200).json(agents);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getLabs,
  getLabProfile,
  getLabTests,
  getLabSlots,
  updateLabProfile,
  updateLabTests,
  updateLabSlots,
  getResolvedMapLink,
  getLabAgents
};
