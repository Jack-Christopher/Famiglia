const { Schema, model } = require("mongoose");

const UserSchema = new Schema({
  email: { type: String, required: true, unique: true, index: true },
  password: { type: String, required: true },
  full_name: { type: String },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  is_active: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
}, { collection: 'users', timestamps: true });

UserSchema.index({ email: 1 }, { unique: true });

module.exports = model('User', UserSchema);
