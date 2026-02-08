// ========== server.js ==========
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB Atlas Connection - FIXED: Changed database name to e_Salon_Services
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://its_your__newboy:root@cluster0.egccvk8.mongodb.net/e_Salon_Services?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB Atlas Connected Successfully to e_Salon_Services!'))
  .catch(err => console.error('❌ MongoDB Connection Error:', err));

// Models
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String },
  role: { type: String, enum: ['user', 'salon', 'admin'], default: 'user' },
  salonName: { type: String },
  address: { type: String },
  services: [{ type: String }],
  homeService: { type: Boolean, default: false },
  verified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  notifications: [{
    type: { type: String, enum: ['appointment', 'status_update', 'system'] },
    title: String,
    message: String,
    appointmentId: mongoose.Schema.Types.ObjectId,
    read: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  }]
});

const AppointmentSchema = new mongoose.Schema({
  customerName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  salon: { type: String, required: true },
  service: { type: String, required: true },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  notes: { type: String },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'completed'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

// SalonData Schema - UPDATED to use shopdata collection
const SalonDataSchema = new mongoose.Schema({
  name: { type: String, required: true },
  city: { type: String, required: true },
  location: { type: String, required: true },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  homeService: { type: Boolean, default: false },
  image: { type: String },
  description: { type: String },
  address: { type: String },
  phone: { type: String },
  email: { type: String },
  timing: { type: String },
  services: [{
    name: { type: String },
    price: { type: String },
    duration: { type: String }
  }],
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verified: { type: Boolean, default: false },
  featured: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  collection: 'shopdata', // 👈 CRITICAL: Specify collection name as 'shopdata'
  versionKey: false
});

const User = mongoose.model('User', UserSchema);
const Appointment = mongoose.model('Appointment', AppointmentSchema);
const SalonData = mongoose.model('SalonData', SalonDataSchema);

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'admin-secret-key';

// Email Transporter Configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password'
  }
});

// ========== MIDDLEWARE FUNCTIONS ==========
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'No token provided'
    });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'Invalid token'
    });
  }
};

const verifyAdmin = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'No token provided'
    });
  }
  try {
    const decoded = jwt.verify(token, ADMIN_SECRET);
    if (decoded.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }
    req.adminId = decoded.adminId;
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'Invalid admin token'
    });
  }
};

// ========== EMAIL FUNCTIONS ==========
const sendEmail = async (to, subject, html) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER || 'your-email@gmail.com',
      to,
      subject,
      html
    };
    await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to: ${to}`);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};

// ========== USER ROUTES ==========
// User Registration
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;
    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword,
      phone,
      role: role || 'user'
    });

    await user.save();

    // Generate token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Registration successful',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      },
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed'
    });
  }
});

// User Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        salonName: user.salonName,
        address: user.address,
        services: user.services,
        homeService: user.homeService,
        verified: user.verified
      },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed'
    });
  }
});

// Salon Registration - UPDATED to accept all fields
// Salon Registration
app.post('/api/salons/register', async (req, res) => {
  try {
    const { 
      ownerName, 
      ownerEmail, 
      password, 
      mobileNumber, 
      salonName, 
      address,
      city,
      location,
      description,
      image,
      timing,
      services,
      homeService 
    } = req.body;
    
    // Check if user exists
    const existingUser = await User.findOne({ email: ownerEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Extract only service names for User model (array of strings)
    const serviceNames = services && Array.isArray(services) 
      ? services.map(service => service.name || service).filter(Boolean)
      : [];

    // Create salon owner
    const salonOwner = new User({
      name: ownerName,
      email: ownerEmail,
      password: hashedPassword,
      phone: mobileNumber,
      role: 'salon',
      salonName,
      address,
      services: serviceNames, // Only service names (strings)
      homeService: homeService || false
    });

    await salonOwner.save();

    // Create salon data entry in shopdata collection with full service objects
    const salonData = new SalonData({
      name: salonName,
      city: city || (address ? address.split(',').pop().trim() : 'Unknown'),
      location: location || address || 'Not specified',
      address: address || 'Not specified',
      phone: mobileNumber,
      email: ownerEmail,
      description: description || '',
      image: image || '',
      timing: timing || '9:00 AM - 8:00 PM',
      homeService: homeService || false,
      services: services || [], // Full service objects with name, price, duration
      ownerId: salonOwner._id,
      verified: false,
      featured: false
    });

    await salonData.save();

    // Generate token
    const token = jwt.sign(
      { userId: salonOwner._id, role: salonOwner.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Salon registration successful',
      user: {
        id: salonOwner._id,
        name: salonOwner.name,
        email: salonOwner.email,
        phone: salonOwner.phone,
        role: salonOwner.role,
        salonName: salonOwner.salonName,
        address: salonOwner.address,
        services: salonOwner.services,
        homeService: salonOwner.homeService
      },
      token
    });
  } catch (error) {
    console.error('Salon registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Salon registration failed'
    });
  }
});

// ========== APPOINTMENT ROUTES ==========
// Book Appointment
app.post('/api/appointments/book', verifyToken, async (req, res) => {
  try {
    const {
      customerName,
      email,
      phone,
      salon,
      service,
      date,
      time,
      notes
    } = req.body;
    // Get user info
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Create appointment
    const appointment = new Appointment({
      customerName: customerName || user.name,
      email: email || user.email,
      phone: phone || user.phone,
      salon,
      service,
      date: new Date(date),
      time,
      notes,
      userId: req.userId,
      status: 'pending'
    });

    await appointment.save();

    // Find salon owner
    const salonOwner = await User.findOne({ 
      salonName: salon,
      role: 'salon'
    });

    // Send email notification
    if (salonOwner && salonOwner.email) {
      const emailHtml = `
        <h2>📅 New Appointment Booking!</h2>
        <p>A new appointment has been booked at your salon.</p>
        <h3>Appointment Details:</h3>
        <ul>
          <li><strong>Customer:</strong> ${customerName || user.name}</li>
          <li><strong>Email:</strong> ${email || user.email}</li>
          <li><strong>Phone:</strong> ${phone || user.phone}</li>
          <li><strong>Service:</strong> ${service}</li>
          <li><strong>Date:</strong> ${new Date(date).toLocaleDateString()}</li>
          <li><strong>Time:</strong> ${time}</li>
          ${notes ? `<li><strong>Notes:</strong> ${notes}</li>` : ''}
        </ul>
        <p>Please log in to your dashboard to confirm or manage this appointment.</p>
      `;
      
      await sendEmail(salonOwner.email, `New Appointment - ${salon}`, emailHtml);
    }

    // Send confirmation to customer
    const customerEmail = email || user.email;
    const confirmationHtml = `
      <h2>✅ Appointment Confirmed!</h2>
      <p>Your appointment has been booked successfully!</p>
      <h3>Appointment Details:</h3>
      <ul>
        <li><strong>Salon:</strong> ${salon}</li>
        <li><strong>Service:</strong> ${service}</li>
        <li><strong>Date:</strong> ${new Date(date).toLocaleDateString()}</li>
        <li><strong>Time:</strong> ${time}</li>
        ${notes ? `<li><strong>Your Notes:</strong> ${notes}</li>` : ''}
      </ul>
      <p><strong>Confirmation Code:</strong> APPT${appointment._id.toString().slice(-8).toUpperCase()}</p>
      <p>The salon will contact you to confirm your appointment.</p>
      <p>Thank you for choosing our service!</p>
    `;

    await sendEmail(customerEmail, `Appointment Confirmation - ${salon}`, confirmationHtml);

    res.json({
      success: true,
      message: 'Appointment booked successfully',
      appointment
    });
  } catch (error) {
    console.error('Appointment booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to book appointment'
    });
  }
});
// Update Appointment Status (for salon owner or customer)
app.put('/api/appointments/:id/status', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: pending, confirmed, cancelled, completed'
      });
    }

    // Find appointment
    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Get user info
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    // Authorization check
    let isAuthorized = false;
    
    // Salon owners can update appointments for their salon
    if (user.role === 'salon' && appointment.salon === user.salonName) {
      isAuthorized = true;
    } 
    // Customers can only cancel their own appointments
    else if (user.role === 'user' && 
             appointment.userId.toString() === req.userId.toString() && 
             status === 'cancelled') {
      isAuthorized = true;
    }

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this appointment'
      });
    }

    // Update status
    appointment.status = status;
    await appointment.save();

    // Send email notification
    try {
      const statusMessages = {
        confirmed: 'Your appointment has been confirmed!',
        cancelled: 'Your appointment has been cancelled.',
        completed: 'Your appointment has been completed. Thank you!'
      };

      const customerEmail = appointment.email;
      const salonOwner = await User.findOne({ 
        salonName: appointment.salon, 
        role: 'salon' 
      });

      // Notify customer
      if (customerEmail && statusMessages[status]) {
        const emailHtml = `
          <h2>${statusMessages[status]}</h2>
          <p>Your appointment status has been updated to: <strong>${status}</strong></p>
          <h3>Appointment Details:</h3>
          <ul>
            <li><strong>Salon:</strong> ${appointment.salon}</li>
            <li><strong>Service:</strong> ${appointment.service}</li>
            <li><strong>Date:</strong> ${new Date(appointment.date).toLocaleDateString()}</li>
            <li><strong>Time:</strong> ${appointment.time}</li>
          </ul>
          <p>Thank you for using E-Salon!</p>
        `;
        await sendEmail(customerEmail, `Appointment Status Update - ${appointment.salon}`, emailHtml);
      }

      // Notify salon owner (if not cancelled by customer)
      if (salonOwner?.email && status !== 'cancelled') {
        const emailHtml = `
          <h2>Appointment Status Updated</h2>
          <p>An appointment status has been updated to: <strong>${status}</strong></p>
          <h3>Appointment Details:</h3>
          <ul>
            <li><strong>Customer:</strong> ${appointment.customerName}</li>
            <li><strong>Service:</strong> ${appointment.service}</li>
            <li><strong>Date:</strong> ${new Date(appointment.date).toLocaleDateString()}</li>
            <li><strong>Time:</strong> ${appointment.time}</li>
          </ul>
        `;
        await sendEmail(salonOwner.email, `Appointment Status Update - ${appointment.salon}`, emailHtml);
      }
    } catch (emailError) {
      console.error('Email notification failed:', emailError);
      // Don't fail the request if email fails
    }

    res.json({
      success: true,
      message: `Appointment status updated to ${status}!`,
      appointment
    });
  } catch (error) {
    console.error('Update appointment status error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update appointment status'
    });
  }
});

// Get User Appointments
app.get('/api/user/appointments', verifyToken, async (req, res) => {
  try {
    const appointments = await Appointment.find({ userId: req.userId })
      .sort({ date: -1, createdAt: -1 });
    res.json({
      success: true,
      appointments
    });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch appointments'
    });
  }
});
// Get Salon Appointments (for salon owner)
app.get('/api/salon/appointments', verifyToken, async (req, res) => {
  try {
    // Get the logged-in user (salon owner)
    const user = await User.findById(req.userId).select('role salonName');
    if (!user || user.role !== 'salon') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Salon owner only.'
      });
    }

    if (!user.salonName) {
      return res.status(400).json({
        success: false,
        message: 'Salon name not found for this account.'
      });
    }

    // Find appointments where salon name matches the salon owner's salonName
    const appointments = await Appointment.find({ salon: user.salonName })
      .sort({ date: -1, createdAt: -1 });

    console.log(`✅ Found ${appointments.length} appointments for salon: ${user.salonName}`);
    
    res.json({
      success: true,
      appointments
    });
  } catch (error) {
    console.error('Get salon appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch salon appointments'
    });
  }
});
// Update Appointment Status
app.put('/api/appointments/:id/status', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: pending, confirmed, cancelled, completed'
      });
    }

    // Find appointment
    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user is authorized to update this appointment
    // Either the appointment owner (customer) or salon owner can update
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    // Allow salon owners to update appointments for their salon
    if (user.role === 'salon') {
      const salonOwner = await User.findOne({ 
        salonName: appointment.salon, 
        role: 'salon' 
      });
      
      if (!salonOwner || salonOwner._id.toString() !== req.userId.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to update this appointment'
        });
      }
    } 
    // Allow customers to update their own appointments
    else if (user.role === 'user' && appointment.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this appointment'
      });
    }

    // Update status
    appointment.status = status;
    await appointment.save();

    res.json({
      success: true,
      message: 'Appointment status updated successfully',
      appointment
    });
  } catch (error) {
    console.error('Update appointment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update appointment status'
    });
  }
});
// ========== SALON DATA ROUTES ==========
// Get all salons (from shopdata collection)
app.get('/api/shops', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      city,
      service,
      sort = 'createdAt',
      order = 'desc',
      minRating = 0
    } = req.query;
    const skip = (page - 1) * limit;

    let query = {};

    // Filter by city
    if (city && city !== 'all') {
      query.city = { $regex: city, $options: 'i' };
    }

    // Filter by service
    if (service && service !== 'all') {
      query['services.name'] = { $regex: service, $options: 'i' };
    }

    // Filter by minimum rating
    if (minRating > 0) {
      query.rating = { $gte: parseFloat(minRating) };
    }

    // Build sort object
    const sortOrder = order === 'desc' ? -1 : 1;
    const sortObj = { [sort]: sortOrder };

    // For rating sort, also sort by reviewCount
    if (sort === 'rating') {
      sortObj.reviewCount = -1;
    }

    // Get salons with pagination
    const salons = await SalonData.find(query)
      .populate('ownerId', 'name email phone verified')
      .skip(skip)
      .limit(parseInt(limit))
      .sort(sortObj);

    console.log('✅ Fetched salons from shopdata collection:', salons.length);

    // Get total count
    const total = await SalonData.countDocuments(query);

    // Get additional statistics
    const cities = await SalonData.distinct('city');
    const totalVerified = await SalonData.countDocuments({ verified: true });

    // Get average rating
    const ratingStats = await SalonData.aggregate([
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalRatings: { $sum: '$reviewCount' }
        }
      }
    ]);

    const averageRating = ratingStats.length > 0 ? {
      average: ratingStats[0].averageRating || 0,
      totalRatings: ratingStats[0].totalRatings || 0
    } : { average: 0, totalRatings: 0 };

    res.json({
      success: true,
      salons,
      statistics: {
        total,
        totalVerified,
        cities: cities.filter(c => c).slice(0, 10),
        averageRating
      },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('❌ Get shops error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch shops'
    });
  }
});

// Get recently registered shops (last 30 days)
app.get('/api/shops/recent', async (req, res) => {
  try {
    const { limit = 8 } = req.query;
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentShops = await SalonData.find({
      createdAt: { $gte: thirtyDaysAgo }
    })
      .populate('ownerId', 'name email phone verified')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      shops: recentShops,
      count: recentShops.length
    });
  } catch (error) {
    console.error('Get recent shops error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recent shops'
    });
  }
});

// Get salon details by ID
app.get('/api/shops/:id', async (req, res) => {
  try {
    const { id } = req.params;
    // Check if ID is valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid salon ID'
      });
    }

    const salon = await SalonData.findById(id)
      .populate('ownerId', 'name email phone verified createdAt');

    if (!salon) {
      return res.status(404).json({
        success: false,
        message: 'Salon not found'
      });
    }

    // Get similar salons (same city)
    const similarSalons = await SalonData.find({
      city: salon.city,
      _id: { $ne: salon._id }
    })
      .limit(4)
      .select('name city rating reviewCount image services');

    res.json({
      success: true,
      salon: salon.toObject(),
      similarSalons
    });
  } catch (error) {
    console.error('Get salon details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch salon details'
    });
  }
});

// Search salons
app.get('/api/shops/search', async (req, res) => {
  try {
    const { query, city, service, minRating = 0 } = req.query;
    let searchQuery = {};

    // Text search across multiple fields
    if (query) {
      searchQuery.$or = [
        { name: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
        { city: { $regex: query, $options: 'i' } },
        { location: { $regex: query, $options: 'i' } },
        { address: { $regex: query, $options: 'i' } }
      ];
    }

    // Filter by city
    if (city) {
      searchQuery.city = { $regex: city, $options: 'i' };
    }

    // Filter by service
    if (service) {
      searchQuery['services.name'] = { $regex: service, $options: 'i' };
    }

    // Filter by minimum rating
    if (minRating > 0) {
      searchQuery.rating = { $gte: parseFloat(minRating) };
    }

    const salons = await SalonData.find(searchQuery)
      .populate('ownerId', 'name email phone verified')
      .sort({ rating: -1, reviewCount: -1 })
      .limit(20);

    res.json({
      success: true,
      salons,
      totalResults: salons.length
    });
  } catch (error) {
    console.error('Search shops error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search shops'
    });
  }
});

// Get popular cities
app.get('/api/shops/cities/popular', async (req, res) => {
  try {
    const popularCities = await SalonData.aggregate([
      {
        $group: {
          _id: '$city',
          count: { $sum: 1 },
          averageRating: { $avg: '$rating' }
        }
      },
      { $match: { _id: { $ne: null } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    res.json({
      success: true,
      cities: popularCities
    });
  } catch (error) {
    console.error('Get popular cities error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch popular cities'
    });
  }
});

// Get all unique services
app.get('/api/shops/services/all', async (req, res) => {
  try {
    const salons = await SalonData.find().select('services.name');
    const services = new Set();
    salons.forEach(salon => {
      salon.services.forEach(service => {
        if (service.name) {
          services.add(service.name);
        }
      });
    });

    res.json({
      success: true,
      services: Array.from(services).slice(0, 20)
    });
  } catch (error) {
    console.error('Get all services error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch services'
    });
  }
});

// ========== PROFILE ROUTES ==========
// Get User Profile
app.get('/api/user/profile', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get appointment stats
    let appointmentStats = {};
    if (user.role === 'user') {
      const totalAppointments = await Appointment.countDocuments({ userId: req.userId });
      const upcomingAppointments = await Appointment.countDocuments({ 
        userId: req.userId,
        status: { $in: ['pending', 'confirmed'] },
        date: { $gte: new Date() }
      });
      
      appointmentStats = { totalAppointments, upcomingAppointments };
    } else if (user.role === 'salon') {
      const totalBookings = await Appointment.countDocuments({ salon: user.salonName });
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const todaysAppointments = await Appointment.countDocuments({ 
        salon: user.salonName,
        date: { $gte: today, $lt: tomorrow },
        status: { $in: ['pending', 'confirmed'] }
      });
      
      appointmentStats = { totalBookings, todaysAppointments };
    }

    res.json({
      success: true,
      user: {
        ...user.toObject(),
        stats: appointmentStats
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile'
    });
  }
});

// ========== ADMIN ROUTES ==========
// Admin Login
app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    // Simple admin authentication
    if (username === 'admin' && password === 'admin123') {
      const token = jwt.sign(
        { adminId: 'admin', role: 'admin' },
        ADMIN_SECRET,
        { expiresIn: '24h' }
      );
      
      return res.json({
        success: true,
        message: 'Admin login successful',
        token
      });
    }

    res.status(401).json({
      success: false,
      message: 'Invalid admin credentials'
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({
      success: false,
      message: 'Admin login failed'
    });
  }
});

// Admin Dashboard Stats
app.get('/api/admin/dashboard/stats', verifyAdmin, async (req, res) => {
  try {
    // Total counts
    const totalUsers = await User.countDocuments();
    const totalSalons = await SalonData.countDocuments();
    const totalAppointments = await Appointment.countDocuments();

    // Recent appointments (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentAppointments = await Appointment.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });

    // Revenue calculation
    const completedAppointments = await Appointment.countDocuments({ 
      status: 'completed' 
    });
    const estimatedRevenue = completedAppointments * 1000; // Mock ₹1000 per appointment

    // User growth (last 30 days)
    const lastMonth = new Date();
    lastMonth.setDate(lastMonth.getDate() - 30);

    const newUsers = await User.countDocuments({
      createdAt: { $gte: lastMonth }
    });

    const userGrowth = totalUsers > 0 ? Math.round((newUsers / totalUsers) * 100) : 0;

    // Mock chart data
    const dailyBookings = [
      { date: 'Mon', count: Math.floor(Math.random() * 30) + 20 },
      { date: 'Tue', count: Math.floor(Math.random() * 30) + 20 },
      { date: 'Wed', count: Math.floor(Math.random() * 30) + 20 },
      { date: 'Thu', count: Math.floor(Math.random() * 30) + 20 },
      { date: 'Fri', count: Math.floor(Math.random() * 30) + 25 },
      { date: 'Sat', count: Math.floor(Math.random() * 30) + 30 },
      { date: 'Sun', count: Math.floor(Math.random() * 30) + 25 }
    ];

    const popularServices = [
      { service: 'Haircut', count: Math.floor(Math.random() * 50) + 70 },
      { service: 'Facial', count: Math.floor(Math.random() * 50) + 50 },
      { service: 'Hair Spa', count: Math.floor(Math.random() * 50) + 40 },
      { service: 'Manicure', count: Math.floor(Math.random() * 50) + 30 },
      { service: 'Makeup', count: Math.floor(Math.random() * 50) + 20 }
    ];

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalSalons,
        totalAppointments,
        recentAppointments,
        estimatedRevenue,
        userGrowth
      },
      charts: {
        dailyBookings,
        popularServices
      }
    });
  } catch (error) {
    console.error('Admin dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard stats'
    });
  }
});

// ========== TEST ROUTE ==========
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'API is working!',
    timestamp: new Date()
  });
});

// ========== START SERVER ==========
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🔗 MongoDB connected to: e_Salon_Services/shopdata`);
});