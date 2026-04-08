const mongoose = require('mongoose');

const ModuleSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please add a module title']
    },
    videoUrl: {
        type: String,
        required: [true, 'Please add a video URL (YouTube/Vimeo)']
    }
});

const CourseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please add a course title'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Please add a description']
    },
    syllabus: {
        type: String,
        required: [true, 'Please add the course syllabus']
    },
    modules: [ModuleSchema],
    createdBy: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Course', CourseSchema);
