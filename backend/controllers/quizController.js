const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');

// @desc    Create a quiz (Admin only)
// @route   POST /api/quizzes
// @access  Private/Admin
exports.createQuiz = async (req, res) => {
    try {
        const { courseId, title, questions } = req.body;
        
        const quiz = await Quiz.create({
            course: courseId,
            title,
            questions
        });

        res.status(201).json(quiz);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get quizzes for a course
// @route   GET /api/quizzes/course/:courseId
// @access  Private
exports.getCourseQuizzes = async (req, res) => {
    try {
        const quizzes = await Quiz.find({ course: req.params.courseId });
        res.json(quizzes);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Submit a quiz
// @route   POST /api/quizzes/:quizId/submit
// @access  Private
exports.submitQuiz = async (req, res) => {
    try {
        const { answers } = req.body; // e.g. { questionId: "answer string" }
        const quiz = await Quiz.findById(req.params.quizId);
        
        if (!quiz) {
            return res.status(404).json({ message: 'Quiz not found' });
        }

        let correctCount = 0;
        quiz.questions.forEach(q => {
            if (answers[q._id] && answers[q._id] === q.correctAnswer) {
                correctCount++;
            }
        });

        const score = (correctCount / quiz.questions.length) * 100;
        const passed = score >= 70; // 70% passing grade

        const attempt = await QuizAttempt.create({
            user: req.user._id,
            quiz: quiz._id,
            course: quiz.course,
            score,
            passed
        });

        res.json({ attempt, totalQuestions: quiz.questions.length, correctCount });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get student's quiz attempts for a course
// @route   GET /api/quizzes/attempts/course/:courseId
// @access  Private
exports.getQuizAttempts = async (req, res) => {
    try {
        const attempts = await QuizAttempt.find({ user: req.user._id, course: req.params.courseId }).populate('quiz', 'title');
        res.json(attempts);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
