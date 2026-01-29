const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// ========== MIDDLEWARE ==========
app.use(cors({
  origin: ['https://e-salonservices.netlify.app', 'http://localhost:3000'],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// ========== DATABASE CONNECTION ==========
if (!process.env.MONGODB_URI) {
  console.error('❌ ERROR: MONGODB_URI is not defined in .env file');
  process.exit(1);
}

mongoose.connect(process.env.MONGODB_URI)
.then(() => {
  console.log('✅ MongoDB Connected Successfully');
  console.log(`Database: ${mongoose.connection.name}`);
})
.catch(err => {
  console.error('❌ MongoDB Connection Error:', err.message);
  process.exit(1);
});

// ========== USER MODEL (Updated for salon support) ==========
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'user' }, // 'user' or 'salon'
  salonName: { type: String },
  address: { type: String },
  services: { type: [String], default: [] },
  homeService: { type: Boolean, default: false },
  contactEmail: { type: String },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// ========== APPOINTMENT MODEL ==========
const appointmentSchema = new mongoose.Schema({
  customerName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  salon: { type: String, required: true },
  service: { type: String, required: true },
  stylist: { type: String, default: 'Any Available' },
  date: { type: String, required: true },
  time: { type: String, required: true },
  notes: { type: String },
  userId: { type: String },
  status: { type: String, default: 'pending' },
  confirmationCode: { type: String },
  createdAt: { type: Date, default: Date.now }
});

const Appointment = mongoose.model('Appointment', appointmentSchema);

// ========== TEST ENDPOINT ==========
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'Salon API is working!',
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    timestamp: new Date().toISOString()
  });
});

// ========== REGISTRATION (User) ==========
app.post('/api/register', async (req, res) => {
  try {
    console.log('User registration request:', req.body.email);
    
    const { name, phone, email, password } = req.body;

    // Validation
    if (!name || !phone || !email || !password) {
      return res.status(400).json({ 
        success: false,
        message: 'All fields are required' 
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        message: 'User already exists with this email' 
      });
    }

    // Create user
    const newUser = new User({
      name,
      phone,
      email,
      password, // Note: In production, hash passwords!
      role: 'user'
    });

    await newUser.save();

    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false,
        message: 'Email already registered' 
      });
    }
    
    res.status(500).json({ 
      success: false,
      message: 'Server error during registration'
    });
  }
});

// ========== LOGIN ==========
app.post('/api/login', async (req, res) => {
  try {
    console.log('Login request:', req.body.email);
    
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false,
        message: 'Email and password are required' 
      });
    }

    // Find user
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password' 
      });
    }

    // Check password
    if (user.password !== password) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password' 
      });
    }

    res.json({
      success: true,
      message: 'Login successful!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error during login'
    });
  }
});

// ========== SALON REGISTRATION ==========
app.post('/api/salons/register', async (req, res) => {
  try {
    console.log('Salon registration request:', req.body);
    
    const { ownerName, ownerEmail, password, mobileNumber, salonName, address, services, homeService } = req.body;

    // Validation
    if (!ownerName || !ownerEmail || !password || !mobileNumber || !salonName || !address) {
      return res.status(400).json({ 
        success: false,
        message: 'All required fields must be filled' 
      });
    }

    // Check if salon exists
    const existingSalon = await User.findOne({ email: ownerEmail });
    if (existingSalon) {
      return res.status(400).json({ 
        success: false,
        message: 'Salon already registered with this email' 
      });
    }

    // Create salon
    const salon = new User({
      name: ownerName,
      email: ownerEmail,
      password,
      phone: mobileNumber,
      role: 'salon',
      salonName,
      address,
      services: services || [],
      homeService: homeService || false
    });

    await salon.save();

    res.status(201).json({
      success: true,
      message: 'Salon registered successfully!',
      salon: {
        id: salon._id,
        salonName: salon.salonName,
        ownerName: salon.name,
        email: salon.email,
        services: salon.services
      }
    });

  } catch (error) {
    console.error('Salon registration error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false,
        message: 'Email already registered' 
      });
    }
    
    res.status(500).json({ 
      success: false,
      message: 'Server error during salon registration: ' + error.message
    });
  }
});

// ========== APPOINTMENT BOOKING ==========
app.post('/api/appointments/book', async (req, res) => {
  try {
    console.log('Appointment booking request:', req.body);
    
    const { customerName, email, phone, salon, service, date, time, notes, userId } = req.body;

    // Validation
    if (!customerName || !email || !phone || !salon || !service || !date || !time) {
      return res.status(400).json({ 
        success: false,
        message: 'All required fields must be filled' 
      });
    }

    // Create appointment
    const appointment = new Appointment({
      customerName,
      email,
      phone,
      salon,
      service,
      date,
      time,
      notes: notes || '',
      userId: userId || 'guest',
      confirmationCode: 'APP' + Math.floor(100000 + Math.random() * 900000)
    });

    await appointment.save();

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully!',
      appointment: {
        id: appointment._id,
        customerName: appointment.customerName,
        salon: appointment.salon,
        service: appointment.service,
        date: appointment.date,
        time: appointment.time,
        confirmationCode: appointment.confirmationCode
      }
    });

  } catch (error) {
    console.error('Appointment booking error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error during appointment booking: ' + error.message
    });
  }
});

// ========== GET ALL SALONS ==========
app.get('/api/salons', async (req, res) => {
  try {
    // Find all salons (users with role 'salon')
    const salons = await User.find({ role: 'salon' }).select('-password');
    
    res.json({
      success: true,
      count: salons.length,
      salons
    });
  } catch (error) {
    console.error('Get salons error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error fetching salons'
    });
  }
});

// ========== 404 HANDLER ==========
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// ========== START SERVER ==========
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Salon Server running on port ${PORT}`);
  console.log(`🌐 API available at: http://localhost:${PORT}`);
});