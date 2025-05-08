// server/init.js
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/users');

// Get command line arguments
const args = process.argv.slice(2);
if (args.length < 3) {
  console.error('Usage: node server/init.js <email> <displayName> <password>');
  process.exit(1);
}

const [email, displayName, password] = args;

async function initializeDatabase() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/phreddit', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');
    
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email });
    if (existingAdmin) {
      console.log('Admin user already exists');
      await mongoose.disconnect();
      return;
    }
    
    // Hash admin password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // Create admin user
    const admin = new User({
      firstName: 'Admin',
      lastName: 'User',
      email,
      displayName,
      password: hashedPassword,
      reputation: 1000 // Admin users start with 1000 reputation as per spec
    });
    
    await admin.save();
    console.log('Admin user created successfully');
    
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
}

initializeDatabase();