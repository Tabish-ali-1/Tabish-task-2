const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
    const Progress = require('./models/Progress');
    const User = require('./models/User');
    const Course = require('./models/Course');
    const p = await Progress.findOne({ isCourseCompleted: true }).populate('user').populate('course');
    if(p) {
        console.log('User ID:', p.user._id);
        console.log('User Name:', p.user.name);
        console.log('Course ID:', p.course._id);
        const jwt = require('jsonwebtoken');
        const token = jwt.sign({id: p.user._id}, process.env.JWT_SECRET);
        console.log('Token:', token);
        console.log(`URL: http://localhost:5000/api/certificates/${p.course._id}?token=${token}`);
    } else {
        console.log('No completed progress found');
    }
    mongoose.disconnect();
}).catch(console.error);
