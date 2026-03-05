const { Schema, model } = require("mongoose");

const EventSchema = new Schema({
  tree_id: { type: Schema.Types.ObjectId, ref: 'Tree', required: true, index: true },
  person_id: { type: Schema.Types.ObjectId, ref: 'Person', required: true, index: true },
  type: {
    type: String,
    required: true,
    enum: ['birth', 'death', 'marriage', 'divorce', 'custom'],
    default: 'custom'
  },
  date: { type: Date, required: true, index: true },
  location: { type: String },
  description: { type: String },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
}, { collection: 'events', timestamps: true });

EventSchema.index({ tree_id: 1, date: 1 });
EventSchema.index({ person_id: 1 });

module.exports = model('Event', EventSchema);
