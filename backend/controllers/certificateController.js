const PDFDocument = require('pdfkit');
const Progress = require('../models/Progress');
const Course = require('../models/Course');
const path = require('path');

// @desc    Generate and download certificate
// @route   GET /api/certificates/:courseId
// @access  Private
exports.generateCertificate = async (req, res) => {
    try {
        const { courseId } = req.params;

        // Check if course exists
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Check user progress
        const progress = await Progress.findOne({ user: req.user._id, course: courseId });
        
        if (!progress || !progress.isCourseCompleted) {
            return res.status(400).json({ message: 'Course not fully completed yet' });
        }

        // Here we could also check QuizAttempt if we want to enforce passing quizzes
        // For simplicity, we are checking isCourseCompleted from Progress (modules watched)

        const doc = new PDFDocument({
            layout: 'landscape',
            size: 'A4',
        });

        doc.on('error', (err) => {
            console.error('PDFKit error:', err);
            if (!res.headersSent) {
                res.status(500).json({ message: 'Error generating PDF' });
            }
        });

        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Certificate-${course.title.replace(/\s+/g, '-')}.pdf`);

        doc.pipe(res);

        // Certificate Design
        doc.rect(0, 0, doc.page.width, doc.page.height).fill('#fff');

        // Border
        doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).stroke('#333');

        doc.fontSize(40).fill('#000').text('Certificate of Completion', {
            align: 'center'
        });
        doc.moveDown();

        doc.fontSize(20).text('This is to certify that', {
            align: 'center'
        });
        doc.moveDown();

        const userName = req.user.name || req.user.username || 'Student';

        doc.fontSize(30).fill('#1D4ED8').text(userName.toUpperCase(), {
            align: 'center'
        });
        doc.moveDown();

        doc.fontSize(20).fill('#000').text('has successfully completed the course', {
            align: 'center'
        });
        doc.moveDown();

        doc.fontSize(25).fill('#1E293B').text(`"${course.title}"`, {
            align: 'center'
        });
        doc.moveDown(2);

        doc.fontSize(15).fill('#000').text(`Date: ${new Date().toLocaleDateString()}`, {
            align: 'center'
        });

        doc.end();

    } catch (error) {
        console.error('Certificate generation error:', error);
        if (!res.headersSent) {
            res.status(500).json({ message: 'Server error generating certificate' });
        } else {
            // End the doc stream to prevent ERR_STREAM_WRITE_AFTER_END
            if (typeof doc !== 'undefined') {
                doc.unpipe(res);
                doc.end();
            }
            res.end();
        }
    }
};
