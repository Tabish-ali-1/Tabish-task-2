const express = require('express');
const router = express.Router();
const { enrollInCourse, getStudentProgress, markModuleCompleted } = require('../controllers/progressController');
const { protect } = require('../middleware/authMiddleware');

router.post('/enroll', protect, enrollInCourse);
router.get('/', protect, getStudentProgress);
router.put('/:courseId/module/:moduleId', protect, markModuleCompleted);

module.exports = router;
