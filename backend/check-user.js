const mongoose = require('mongoose');
require('dotenv').config();
const fs = require('fs');

mongoose.connect(process.env.MONGODB_URI).then(async () => {
    const User = require('./models/User');
    const u = await User.findOne({});
    fs.writeFileSync('user.json', JSON.stringify(u, null, 2));
    mongoose.disconnect();
}).catch(console.error);
