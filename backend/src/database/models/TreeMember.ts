const { Schema, model } = require("mongoose");

const TreeMemberSchema = new Schema({
  tree_id: { type: Schema.Types.ObjectId, ref: 'Tree', required: true, index: true },
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  role: {
    type: String,
    required: true,
    enum: ['owner', 'admin', 'editor', 'viewer', 'suggester'],
    default: 'viewer'
  },
  invited_by: { type: Schema.Types.ObjectId, ref: 'User' },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
}, { collection: 'tree_members', timestamps: true });

TreeMemberSchema.index({ tree_id: 1, user_id: 1 }, { unique: true });
TreeMemberSchema.index({ user_id: 1 });

module.exports = model('TreeMember', TreeMemberSchema);
