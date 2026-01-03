const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Register user (NO PASSWORD HASHING)
router.post('/register', async (req, res) => {
    try {
        console.log('📝 User registration:', req.body.email);
        
        const { name, email, phone, password } = req.body;
        
        // Validation
        if (!name || !email || !phone || !password) {
            return res.status(400).json({ 
                success: false,
                message: 'All fields are required' 
            });
        }
        
        if (password.length < 6) {
            return res.status(400).json({ 
                success: false,
                message: 'Password must be at least 6 characters' 
            });
        }
        
        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ 
                success: false,
                message: 'User with this email already exists' 
            });
        }
        
        // Create user with plain password (NO HASHING)
        const user = new User({
            name,
            email,
            phone,
            password, // Plain password
            role: 'user'
        });
        
        await user.save();
        
        // Response without password
        const userResponse = {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            createdAt: user.createdAt
        };
        
        res.status(201).json({ 
            success: true,
            message: 'User registered successfully', 
            data: {
                user: userResponse
            }
        });
        
    } catch (error) {
        console.error('❌ Registration error:', error.message);
        
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Email already exists'
            });
        }
        
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: messages.join(', ')
            });
        }
        
        res.status(500).json({ 
            success: false,
            message: 'Registration failed. Please try again.'
        });
    }
});

// Get all users
router.get('/', async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        
        res.json({
            success: true,
            count: users.length,
            data: users
        });
        
    } catch (error) {
        console.error('❌ Get users error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Failed to fetch users'
        });
    }
});

module.exports = router;