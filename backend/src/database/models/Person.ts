const { Schema, model } = require("mongoose");

const PersonSchema = new Schema({
  tree_id: { type: Schema.Types.ObjectId, ref: 'Tree', required: true, index: true },
  first_name: { type: String, required: true },
  last_name: { type: String },
  birth_date: { type: Date },
  death_date: { type: Date },
  gender: { type: String, enum: ['male', 'female', 'other', 'unknown'], default: 'unknown' },
  photos: [{ type: String }],
  notes: { type: String },
  position: {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 }
  },
  metadata: { type: Schema.Types.Mixed, default: {} },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
}, { collection: 'persons', timestamps: true });

PersonSchema.index({ tree_id: 1 });
PersonSchema.index({ tree_id: 1, first_name: 1, last_name: 1 });

module.exports = model('Person', PersonSchema);
