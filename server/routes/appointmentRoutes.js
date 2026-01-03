const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');

// Book appointment
router.post('/book', async (req, res) => {
    try {
        console.log('📅 Booking appointment for:', req.body.email);
        
        const appointmentData = req.body;
        
        // Validation
        const requiredFields = ['customerName', 'email', 'phone', 'salon', 'service', 'appointmentDate', 'appointmentTime'];
        const missingFields = requiredFields.filter(field => !appointmentData[field]);
        
        if (missingFields.length > 0) {
            return res.status(400).json({ 
                success: false,
                message: `Missing required fields: ${missingFields.join(', ')}` 
            });
        }
        
        const appointment = new Appointment(appointmentData);
        await appointment.save();
        
        res.status(201).json({ 
            success: true,
            message: 'Appointment booked successfully', 
            data: appointment
        });
        
    } catch (error) {
        console.error('❌ Booking error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Failed to book appointment'
        });
    }
});

// Get appointments by user email
router.get('/user/:email', async (req, res) => {
    try {
        const appointments = await Appointment.find({ email: req.params.email })
            .sort({ appointmentDate: -1, appointmentTime: -1 });
        
        res.json({
            success: true,
            count: appointments.length,
            data: appointments
        });
        
    } catch (error) {
        console.error('❌ Get appointments error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Failed to fetch appointments'
        });
    }
});

// Get all appointments
router.get('/', async (req, res) => {
    try {
        const appointments = await Appointment.find()
            .sort({ appointmentDate: -1, appointmentTime: -1 });
        
        res.json({
            success: true,
            count: appointments.length,
            data: appointments
        });
        
    } catch (error) {
        console.error('❌ Get all appointments error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Failed to fetch appointments'
        });
    }
});

module.exports = router;