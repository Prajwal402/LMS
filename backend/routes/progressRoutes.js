const express = require('express');
const router = express.Router();
const progressController = require('../controllers/progressController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/courses/:courseId', authenticateToken, progressController.getCourseProgress);
router.get('/lectures/:lectureId', authenticateToken, progressController.getLectureProgress);
router.post('/lectures/:lectureId', authenticateToken, progressController.updateLectureProgress);

module.exports = router;
