
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Direct MongoDB collection access (bypass Mongoose models)
router.post('/direct-register', async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;
        
        console.log('Direct registration attempt:', { name, email });
        
        // Get the database connection
        const db = mongoose.connection.db;
        
        // Check if user exists
        const existingUser = await db.collection('users').findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email already exists'
            });
        }
        
        // Create user document
        const userDoc = {
            name,
            email,
            phone,
            password, // Store plain for now
            createdAt: new Date(),
            role: 'user'
        };
        
        // Insert directly into MongoDB
        const result = await db.collection('users').insertOne(userDoc);
        
        res.json({
            success: true,
            message: 'User registered directly to MongoDB',
            data: {
                userId: result.insertedId,
                name,
                email,
                phone
            }
        });
        
    } catch (error) {
        console.error('Direct registration error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Test MongoDB connection
router.get('/test-db', async (req, res) => {
    try {
        const db = mongoose.connection.db;
        const collections = await db.listCollections().toArray();
        
        res.json({
            success: true,
            database: db.databaseName,
            collections: collections.map(c => c.name),
            usersCount: await db.collection('users').countDocuments()
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
