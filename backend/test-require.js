const fs = require('fs');
try {
    const mongoose = require('mongoose');
    const Progress = require('./models/Progress');
    const User = require('./models/User');
} catch (e) {
    fs.writeFileSync('err.txt', e.stack);
}
