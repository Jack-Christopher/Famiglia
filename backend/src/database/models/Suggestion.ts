const { Schema, model } = require("mongoose");

const SuggestionSchema = new Schema({
  tree_id: { type: Schema.Types.ObjectId, ref: 'Tree', required: true },
  person_id: { type: Schema.Types.ObjectId, ref: 'Person' },
  relationship_id: { type: Schema.Types.ObjectId, ref: 'Relationship' },
  entity: {
    type: String,
    enum: ['person', 'relationship']
  },
  type: {
    type: String,
    required: true,
    enum: ['create', 'update', 'delete']
  },
  data: { type: Schema.Types.Mixed, required: true },
  suggested_by: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  reviewed_by: { type: Schema.Types.ObjectId, ref: 'User' },
  reviewed_at: { type: Date },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
}, { collection: 'suggestions', timestamps: true });

SuggestionSchema.index({ tree_id: 1, status: 1 });
SuggestionSchema.index({ suggested_by: 1 });
SuggestionSchema.index({ tree_id: 1, created_at: -1 });

module.exports = model('Suggestion', SuggestionSchema);
