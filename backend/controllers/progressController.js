const Progress = require('../models/Progress');
const Course = require('../models/Course');

// @desc    Enroll in a course
// @route   POST /api/progress/enroll
// @access  Private (Student)
exports.enrollInCourse = async (req, res) => {
    try {
        const { courseId } = req.body;
        
        // Check if course exists
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Check if already enrolled
        const existingProgress = await Progress.findOne({ user: req.user._id, course: courseId });
        if (existingProgress) {
            return res.status(400).json({ message: 'Already enrolled in this course' });
        }

        const progress = await Progress.create({
            user: req.user._id,
            course: courseId
        });

        res.status(201).json(progress);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get student enrolled courses and progress
// @route   GET /api/progress
// @access  Private
exports.getStudentProgress = async (req, res) => {
    try {
        const progressList = await Progress.find({ user: req.user._id }).populate('course');
        res.json(progressList);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Mark a module as completed
// @route   PUT /api/progress/:courseId/module/:moduleId
// @access  Private
exports.markModuleCompleted = async (req, res) => {
    try {
        const { courseId, moduleId } = req.params;

        const progress = await Progress.findOne({ user: req.user._id, course: courseId });
        if (!progress) {
            return res.status(404).json({ message: 'Not enrolled in this course' });
        }

        // Add module if not already completed
        if (!progress.completedModules.includes(moduleId)) {
            progress.completedModules.push(moduleId);
        }

        // Check if course is fully completed
        const course = await Course.findById(courseId);
        if (progress.completedModules.length >= course.modules.length) {
            progress.isCourseCompleted = true;
        }

        await progress.save();
        res.json(progress);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
