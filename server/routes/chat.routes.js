const express = require('express');
const router = express.Router();
const { processMessage, getChatHistory, getConversations } = require('../controllers/chat.controller');
const { protect } = require('../middleware/auth');

router.post('/', processMessage);
router.get('/history/:userId', protect, getChatHistory);
router.get('/conversations', protect, getConversations);

module.exports = router;
