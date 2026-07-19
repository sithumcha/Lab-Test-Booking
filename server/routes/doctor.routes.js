const express = require('express');
const { getDoctorsList, registerDoctor, getDoctorDashboard } = require('../controllers/doctor.controller');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

const router = express.Router();

router.get('/list', getDoctorsList);
router.post('/register', registerDoctor);
router.get('/dashboard', protect, authorize('doctor'), getDoctorDashboard);

module.exports = router;
