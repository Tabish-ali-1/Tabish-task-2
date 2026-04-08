const mongoose = require('mongoose');
require('dotenv').config();

console.log('Connecting to mongoose...');
mongoose.connect(process.env.MONGO_URI).then(async () => {
    const Progress = require('./models/Progress');
    const p = await Progress.findOne().populate('user');
    if(!p) {
        console.log('No progress');
        return mongoose.disconnect();
    }
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({id: p.user._id}, process.env.JWT_SECRET);
    
    console.log(`http://localhost:5000/api/certificates/${p.course._id}?token=${token}`);
    mongoose.disconnect();
});
