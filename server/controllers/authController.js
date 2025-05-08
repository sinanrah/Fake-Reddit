// server/controllers/authController.js
const bcrypt = require('bcrypt');
const User = require('../models/users');
const saltRounds = 10;

exports.register = async (req, res) => {
  try {
    const { firstName, lastName, email, displayName, password } = req.body;
    
    // Check for existing user with same email or display name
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
    
    // Check if password contains first name, last name, display name, or email
    if (password.includes(firstName) || 
        password.includes(lastName) || 
        password.includes(displayName) || 
        password.includes(email)) {
      return res.status(400).json({ 
        message: 'Password should not contain your name, display name, or email' 
      });
    }
    
    // Hash the password
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // Create user with hashed password
    const user = new User({
      firstName,
      lastName,
      email,
      displayName,
      password: hashedPassword
    });
    
    await user.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    
    // Compare password with stored hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    
    // Set up a session for the user
    req.session.userId = user._id;
    req.session.userDisplayName = user.displayName;
    
    res.status(200).json({ 
      message: 'Login successful',
      user: {
        displayName: user.displayName,
        reputation: user.reputation
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.logout = async (req, res) => {
  try {
    req.session.destroy();
    res.status(200).json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};