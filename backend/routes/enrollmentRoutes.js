const express = require('express');
const router = express.Router();
const enrollmentController = require('../controllers/enrollmentController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.post('/', enrollmentController.enroll);
router.get('/my-courses', enrollmentController.getMyCourses);
router.get('/:courseId', enrollmentController.getEnrollmentStatus);

module.exports = router;
