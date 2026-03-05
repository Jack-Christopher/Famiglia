const { Schema, model } = require("mongoose");

const TreeSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true },
  description: { type: String },
  is_public: { type: Boolean, default: false },
  settings: {
    layout: { type: String, enum: ['hierarchical', 'radial', 'custom'], default: 'hierarchical' },
    node_positions: { type: Schema.Types.Mixed, default: {} }
  },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
}, { collection: 'trees', timestamps: true });

TreeSchema.index({ user_id: 1 });

module.exports = model('Tree', TreeSchema);
