// server/routes/auth.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const User = require('../models/users');

// Register a new user
router.post('/register', async (req, res) => {
  try {
    const { firstName, lastName, email, displayName, password, confirmPassword } = req.body;
    
    // Validate that passwords match
    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }
    
    // Check if email or display name already exists
    const existingUser = await User.findOne({ 
      $or: [
        { email: email },
        { displayName: displayName }
      ]
    });
    
    if (existingUser) {
      return res.status(400).json({ 
        message: 'A user with this email or display name already exists' 
      });
    }
    
    // Validate password doesn't contain personal info
    if (password.toLowerCase().includes(firstName.toLowerCase()) || 
        password.toLowerCase().includes(lastName.toLowerCase()) || 
        password.toLowerCase().includes(displayName.toLowerCase()) || 
        password.toLowerCase().includes(email.toLowerCase())) {
      return res.status(400).json({ 
        message: 'Password should not contain your name, display name, or email' 
      });
    }
    
    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // Create new user with hashed password
    const newUser = new User({
      firstName,
      lastName,
      email,
      displayName,
      password: hashedPassword,
      reputation: 100,
    });
    
    await newUser.save();
    
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    
    // Compare password with hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    
    // Set session
    req.session.userId = user._id;
    req.session.isLoggedIn = true;
    req.session.displayName = user.displayName;
    
    res.status(200).json({
      message: 'Login successful',
      user: {
        id: user._id,
        displayName: user.displayName,
        reputation: user.reputation
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Logout user
router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return res.status(500).json({ message: 'Error logging out' });
    }
    res.clearCookie('connect.sid');
    res.status(200).json({ message: 'Logged out successfully' });
  });
});

// Get current user
router.get('/current-user', async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  
  try {
    const user = await User.findById(req.session.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.status(200).json({ user });
  } catch (error) {
    console.error('Error fetching current user:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;