const express = require('express');
const router = express.Router();
const { createQuiz, getCourseQuizzes, submitQuiz, getQuizAttempts } = require('../controllers/quizController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('admin'), createQuiz);
router.get('/course/:courseId', protect, getCourseQuizzes);
router.post('/:quizId/submit', protect, submitQuiz);
router.get('/attempts/course/:courseId', protect, getQuizAttempts);

module.exports = router;
