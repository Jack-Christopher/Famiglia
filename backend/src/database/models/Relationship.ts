const { Schema, model } = require("mongoose");

const RelationshipSchema = new Schema({
  tree_id: { type: Schema.Types.ObjectId, ref: 'Tree', required: true, index: true },
  type: {
    type: String,
    required: true,
    enum: [
      'parent', 'child',
      'spouse',
      'sibling',
      'adopted_parent', 'adopted_child',
      'step_parent', 'step_child',
      'guardian', 'ward'
    ]
  },
  from_person_id: { type: Schema.Types.ObjectId, ref: 'Person', required: true, index: true },
  to_person_id: { type: Schema.Types.ObjectId, ref: 'Person', required: true, index: true },
  metadata: {
    date: { type: Date },
    location: { type: String },
    notes: { type: String }
  },
  is_verified: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
}, { collection: 'relationships', timestamps: true });

RelationshipSchema.index({ tree_id: 1 });
RelationshipSchema.index({ from_person_id: 1 });
RelationshipSchema.index({ to_person_id: 1 });
RelationshipSchema.index({ tree_id: 1, from_person_id: 1, to_person_id: 1 });

module.exports = model('Relationship', RelationshipSchema);
