const express = require('express');
const router = express.Router();
const lectureController = require('../controllers/lectureController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/:lectureId', authenticateToken, lectureController.getLectureInfo);

module.exports = router;
