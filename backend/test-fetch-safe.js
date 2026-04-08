const mongoose = require('mongoose');
require('dotenv').config();
const fs = require('fs');
console.log('Connecting to mongoose...');
mongoose.connect(process.env.MONGODB_URI).then(async () => {
    try {
        const Progress = require('./models/Progress');
        const p = await Progress.findOne().populate('user');
        if(!p) {
            fs.writeFileSync('err2.txt', 'No progress');
            return mongoose.disconnect();
        }
        const jwt = require('jsonwebtoken');
        const token = jwt.sign({id: p.user._id}, process.env.JWT_SECRET);
        
        const http = require('http');
        http.get(`http://localhost:5000/api/certificates/${p.course._id}?token=${token}`, (res) => {
            let dataLen = 0;
            res.on('data', c => { dataLen += c.length; });
            res.on('end', () => { 
                fs.writeFileSync('err2.txt', `Success! Status: ${res.statusCode}, Bytes: ${dataLen}`);
                mongoose.disconnect(); 
            });
        }).on('error', e => {
            fs.writeFileSync('err2.txt', 'Fetch error: ' + e.message);
            mongoose.disconnect();
        });
    } catch(e) {
        fs.writeFileSync('err2.txt', e.stack);
        mongoose.disconnect();
    }
}).catch(e => {
    fs.writeFileSync('err2.txt', e.stack);
});
