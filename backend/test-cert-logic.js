const mongoose = require('mongoose');
require('dotenv').config();
const PDFDocument = require('pdfkit');
const fs = require('fs');

mongoose.connect(process.env.MONGO_URI).then(async () => {
    try {
        const Course = require('./models/Course');
        const Progress = require('./models/Progress');
        const User = require('./models/User');

        const p = await Progress.findOne({ isCourseCompleted: true }).populate('user').populate('course');
        if(!p) {
            console.log('No completed progress found');
            return;
        }

        const course = p.course;
        const user = p.user;

        const doc = new PDFDocument({
            layout: 'landscape',
            size: 'A4',
        });

        doc.pipe(fs.createWriteStream('test-certificate.pdf'));

        doc.rect(0, 0, doc.page.width, doc.page.height).fill('#fff');
        doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).stroke('#333');

        doc.fontSize(40).fill('#000').text('Certificate of Completion', { align: 'center' });
        doc.moveDown();

        doc.fontSize(20).text('This is to certify that', { align: 'center' });
        doc.moveDown();

        doc.fontSize(30).fill('#1D4ED8').text(user.name.toUpperCase(), { align: 'center' });
        doc.moveDown();

        doc.fontSize(20).fill('#000').text('has successfully completed the course', { align: 'center' });
        doc.moveDown();

        doc.fontSize(25).fill('#1E293B').text(`"${course.title}"`, { align: 'center' });
        doc.moveDown(2);

        doc.fontSize(15).fill('#000').text(`Date: ${new Date().toLocaleDateString()}`, { align: 'center' });

        doc.end();
        fs.writeFileSync('error.txt', 'SUCCESS!');
    } catch(err) {
        fs.writeFileSync('error.txt', err.stack || err.toString());
    } finally {
        mongoose.disconnect();
    }
});
