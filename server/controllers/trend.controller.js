const Result = require('../models/Result');

/**
 * Get aggregated trends for a patient
 */
const getPatientTrends = async (req, res) => {
  try {
    const patientId = req.user._id;

    // Fetch all results for this patient that have metrics
    const results = await Result.find({ patientId, metrics: { $exists: true } })
      .sort({ uploadedAt: 1 })
      .populate('labId', 'name');

    // We want to transform this into an array of data points suitable for charts
    // e.g., Group by date, and extract specific metrics
    const trends = [];
    results.forEach(result => {
      // mongoose Map type
      if (result.metrics && result.metrics.size > 0) {
        const dataPoint = {
          date: new Date(result.uploadedAt).toLocaleDateString(),
          labName: result.labId ? result.labId.name : 'Unknown Lab',
        };
        for (let [key, value] of result.metrics.entries()) {
          dataPoint[key] = value;
        }
        trends.push(dataPoint);
      }
    });

    return res.status(200).json({ success: true, count: trends.length, data: trends });
  } catch (error) {
    console.error('Get patient trends error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getPatientTrends
};
