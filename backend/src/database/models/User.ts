const { Schema, model } = require("mongoose");

const UserSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  full_name: { type: String, trim: true },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  is_active: { type: Boolean, default: true },
  tokenVersion: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
}, { collection: 'users', timestamps: true });

module.exports = model('User', UserSchema);
