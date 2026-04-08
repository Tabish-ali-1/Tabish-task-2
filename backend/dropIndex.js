require('dotenv').config();
const mongoose = require('mongoose');

const dropIndex = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');
        
        const db = mongoose.connection.db;
        const collection = db.collection('users');
        
        await collection.dropIndex('username_1');
        console.log('Successfully dropped username_1 index from users collection');
        
    } catch (error) {
        console.error('Error dropping index:', error.message);
        if (error.code === 27) {
            console.log('Index not found, may have already been dropped.');
        }
    } finally {
        process.exit();
    }
};

dropIndex();
