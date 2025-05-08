// server/models/users.js
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  displayName: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  reputation: { type: Number, default: 100 },
  memberSince: { type: Date, default: Date.now }
});

// Method to validate password during login
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;