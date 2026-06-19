const express = require('express');
const router = express.Router();
const { 
  registerPatient, 
  verifyOtp, 
  login, 
  googleLogin, 
  refreshToken, 
  logout 
} = require('../controllers/auth.controller');

router.post('/register', registerPatient);
router.post('/verify-otp', verifyOtp);
router.post('/login', login);
router.post('/google', googleLogin);
router.post('/refresh', refreshToken);
router.post('/logout', logout);

module.exports = router;
