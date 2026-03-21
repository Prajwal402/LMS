const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/', courseController.getCourses);
router.get('/:courseId', courseController.getCourseById);
router.get('/:courseId/tree', authenticateToken, courseController.getCourseTree);

module.exports = router;
