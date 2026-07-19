const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const FamilyMemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  relation: { type: String, required: true }
});

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { 
    type: String, 
    unique: true, 
    sparse: true, 
    lowercase: true, 
    trim: true 
  },
  password: { type: String },
  phone: { 
    type: String, 
    unique: true, 
    sparse: true, 
    trim: true 
  },
  role: { 
    type: String, 
    enum: ['patient', 'lab', 'admin', 'doctor'], 
    default: 'patient' 
  },
  isVerified: { type: Boolean, default: false },
  familyMembers: [FamilyMemberSchema],
  createdAt: { type: Date, default: Date.now }
});

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
UserSchema.methods.comparePassword = async function (enteredPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
