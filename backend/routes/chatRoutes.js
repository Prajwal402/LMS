const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.post('/sessions', chatController.createSession);
router.get('/sessions', chatController.getSessions);
router.get('/sessions/:sessionId/messages', chatController.getSessionMessages);
router.post('/stream', chatController.streamChatResponse);

// Legacy
router.post('/', chatController.generateChatResponse);
router.get('/history', chatController.getChatHistory);

module.exports = router;
