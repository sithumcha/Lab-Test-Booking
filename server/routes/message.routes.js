const express = require('express');
const router = express.Router();
const { sendMessage, getMessages } = require('../controllers/message.controller');
const { protect } = require('../middleware/auth');

router.post('/', protect, sendMessage);
router.get('/:bookingId', protect, getMessages);

module.exports = router;
