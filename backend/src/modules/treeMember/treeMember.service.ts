const repo = require("./treeMember.repository");
const Tree = require("../../database/models/Tree");
const User = require("../../database/models/User");

module.exports = {
  async getAll(treeId: string, userId: string) {
    // Check if user has access to tree
    const tree = await Tree.findById(treeId);
    if (!tree) {
      throw new Error("Tree not found");
    }
    
    const isOwner = tree.user_id.toString() === userId;
    const member = await repo.findOne(treeId, userId);
    
    if (!isOwner && !member) {
      throw new Error("Access denied to this tree");
    }
    
    return repo.findAll(treeId);
  },

  async invite(treeId: string, email: string, role: string, invitedBy: string) {
    const tree = await Tree.findById(treeId);
    if (!tree) {
      throw new Error("Tree not found");
    }

    // Check if inviter has permission (owner or admin)
    const isOwner = tree.user_id.toString() === invitedBy;
    const inviterMember = await repo.findOne(treeId, invitedBy);
    const canInvite = isOwner || (inviterMember && ['owner', 'admin'].includes(inviterMember.role));
    
    if (!canInvite) {
      throw new Error("Only owner or admin can invite members");
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      throw new Error("User not found");
    }

    // Check if already a member
    const existing = await repo.findOne(treeId, user._id.toString());
    if (existing) {
      throw new Error("User is already a member of this tree");
    }

    // Don't allow inviting the owner
    if (tree.user_id.toString() === user._id.toString()) {
      throw new Error("Tree owner is already a member");
    }

    return repo.create({
      tree_id: treeId,
      user_id: user._id.toString(),
      role: role || 'viewer',
      invited_by: invitedBy
    });
  },

  async updateRole(treeId: string, memberUserId: string, newRole: string, requesterUserId: string) {
    const tree = await Tree.findById(treeId);
    if (!tree) {
      throw new Error("Tree not found");
    }

    // Check if requester has permission (owner or admin)
    const isOwner = tree.user_id.toString() === requesterUserId;
    const requesterMember = await repo.findOne(treeId, requesterUserId);
    const canManage = isOwner || (requesterMember && ['owner', 'admin'].includes(requesterMember.role));
    
    if (!canManage) {
      throw new Error("Only owner or admin can manage members");
    }

    // Don't allow changing owner's role
    if (tree.user_id.toString() === memberUserId) {
      throw new Error("Cannot change owner's role");
    }

    return repo.update(treeId, memberUserId, { role: newRole });
  },

  async remove(treeId: string, memberUserId: string, requesterUserId: string) {
    const tree = await Tree.findById(treeId);
    if (!tree) {
      throw new Error("Tree not found");
    }

    // Check if requester has permission (owner or admin)
    const isOwner = tree.user_id.toString() === requesterUserId;
    const requesterMember = await repo.findOne(treeId, requesterUserId);
    const canManage = isOwner || (requesterMember && ['owner', 'admin'].includes(requesterMember.role));
    
    if (!canManage) {
      throw new Error("Only owner or admin can remove members");
    }

    // Don't allow removing owner
    if (tree.user_id.toString() === memberUserId) {
      throw new Error("Cannot remove tree owner");
    }

    return repo.delete(treeId, memberUserId);
  }
};
