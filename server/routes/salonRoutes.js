const express = require('express');
const router = express.Router();
const Salon = require('../models/Salon');

// Register salon (NO PASSWORD HASHING)
router.post('/register', async (req, res) => {
    try {
        console.log('💈 Salon registration:', req.body.salonName);
        
        const salonData = req.body;
        
        // Basic validation
        if (!salonData.ownerName || !salonData.ownerEmail || !salonData.password) {
            return res.status(400).json({ 
                success: false,
                message: 'Owner details are required' 
            });
        }
        
        // Check if salon already exists
        const existingSalon = await Salon.findOne({ 
            $or: [
                { ownerEmail: salonData.ownerEmail },
                { salonName: salonData.salonName }
            ]
        });
        
        if (existingSalon) {
            return res.status(400).json({ 
                success: false,
                message: 'Salon with this email or name already exists' 
            });
        }
        
        // Convert services array if needed
        if (typeof salonData.services === 'string') {
            salonData.services = salonData.services.split(',').map(s => s.trim());
        }
        
        const salon = new Salon(salonData);
        await salon.save();
        
        // Response without password
        const salonResponse = {
            id: salon._id,
            ownerName: salon.ownerName,
            ownerEmail: salon.ownerEmail,
            contactEmail: salon.contactEmail,
            phone: salon.phone,
            salonName: salon.salonName,
            address: salon.address,
            services: salon.services,
            homeService: salon.homeService,
            createdAt: salon.createdAt
        };
        
        res.status(201).json({ 
            success: true,
            message: 'Salon registered successfully', 
            data: {
                salon: salonResponse
            }
        });
        
    } catch (error) {
        console.error('❌ Salon registration error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Failed to register salon'
        });
    }
});

// Get all salons
router.get('/', async (req, res) => {
    try {
        const salons = await Salon.find().select('-password');
        res.json({
            success: true,
            count: salons.length,
            data: salons
        });
    } catch (error) {
        res.status(500).json({ 
            success: false,
            message: 'Failed to fetch salons'
        });
    }
});

module.exports = router;