const repo = require("./treeMember.repository");
const Tree = require("../../database/models/Tree");
const User = require("../../database/models/User");
const AppError = require("../../shared/errors/AppError");

const MANAGER_ROLES = ["owner", "admin"];

async function loadTree(treeId: string) {
  const tree = await Tree.findById(treeId);
  if (!tree) {
    throw new AppError(404, "Tree not found", "TREE_NOT_FOUND");
  }
  return tree;
}

async function canManageTree(tree: any, userId: string) {
  if (tree.user_id.toString() === userId) return true;
  const member = await repo.findOne(tree._id.toString(), userId);
  return Boolean(member && MANAGER_ROLES.includes(member.role));
}

module.exports = {
  async getAll(treeId: string) {
    await loadTree(treeId);
    return repo.findAll(treeId);
  },

  async invite(treeId: string, email: string, role: string, invitedBy: string) {
    const tree = await loadTree(treeId);

    if (!(await canManageTree(tree, invitedBy))) {
      throw new AppError(403, "Only owner or admin can invite members", "FORBIDDEN");
    }

    const user = await User.findOne({ email });
    if (!user) {
      throw new AppError(404, "User not found", "USER_NOT_FOUND");
    }

    if (tree.user_id.toString() === user._id.toString()) {
      throw new AppError(400, "Tree owner is already a member", "ALREADY_MEMBER");
    }

    const existing = await repo.findOne(treeId, user._id.toString());
    if (existing) {
      throw new AppError(409, "User is already a member of this tree", "ALREADY_MEMBER");
    }

    return repo.create({
      tree_id: treeId,
      user_id: user._id.toString(),
      role: role || "viewer",
      invited_by: invitedBy,
    });
  },

  async updateRole(treeId: string, memberUserId: string, newRole: string, requesterUserId: string) {
    const tree = await loadTree(treeId);

    if (!(await canManageTree(tree, requesterUserId))) {
      throw new AppError(403, "Only owner or admin can manage members", "FORBIDDEN");
    }

    if (tree.user_id.toString() === memberUserId) {
      throw new AppError(400, "Cannot change owner's role", "OWNER_IMMUTABLE");
    }

    const updated = await repo.update(treeId, memberUserId, { role: newRole });
    if (!updated) {
      throw new AppError(404, "Member not found", "NOT_FOUND");
    }
    return updated;
  },

  async remove(treeId: string, memberUserId: string, requesterUserId: string) {
    const tree = await loadTree(treeId);

    if (!(await canManageTree(tree, requesterUserId))) {
      throw new AppError(403, "Only owner or admin can remove members", "FORBIDDEN");
    }

    if (tree.user_id.toString() === memberUserId) {
      throw new AppError(400, "Cannot remove tree owner", "OWNER_IMMUTABLE");
    }

    const removed = await repo.delete(treeId, memberUserId);
    if (!removed) {
      throw new AppError(404, "Member not found", "NOT_FOUND");
    }
    return removed;
  },
};
