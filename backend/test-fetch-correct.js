const mongoose = require('mongoose');
require('dotenv').config();

console.log('Connecting to mongoose...');
mongoose.connect(process.env.MONGODB_URI).then(async () => {
    const Progress = require('./models/Progress');
    const p = await Progress.findOne().populate('user');
    if(!p) {
        console.log('No progress');
        return mongoose.disconnect();
    }
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({id: p.user._id}, process.env.JWT_SECRET);
    
    console.log(`URL: http://localhost:5000/api/certificates/${p.course._id}?token=${token}`);
    
    const http = require('http');
    http.get(`http://localhost:5000/api/certificates/${p.course._id}?token=${token}`, (res) => {
        console.log('Status code:', res.statusCode);
        console.log('Headers:', res.headers);
        let dataLen = 0;
        res.on('data', c => { dataLen += c.length; });
        res.on('end', () => { 
            console.log('Total bytes:', dataLen);
            mongoose.disconnect(); 
        });
    }).on('error', e => {
        console.error('Fetch error:', e);
        mongoose.disconnect();
    });
}).catch(console.error);
