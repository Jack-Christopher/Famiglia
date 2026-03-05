const repo = require("./tree.repository");
const TreeMember = require("../../database/models/TreeMember");

module.exports = {
  async getAll(userId: string) {
    return repo.findAll(userId);
  },

  async getOne(id: string, userId: string) {
    const tree = await repo.findById(id);
    if (!tree) return null;
    
    // Check if user has access (owner or member)
    const hasAccess = tree.user_id.toString() === userId || 
      await TreeMember.findOne({ tree_id: id, user_id: userId });
    
    if (!hasAccess) return null;
    return tree;
  },

  async create(dto: any, userId: string) {
    const treeData = {
      ...dto,
      user_id: userId
    };
    const tree = await repo.create(treeData);
    
    // Create TreeMember entry for owner
    await TreeMember.create({
      tree_id: tree._id,
      user_id: userId,
      role: 'owner'
    });
    
    return tree;
  },

  async update(id: string, dto: any, userId: string) {
    const tree = await repo.findById(id);
    if (!tree) return null;
    
    // Only owner can update tree settings
    if (tree.user_id.toString() !== userId) {
      throw new Error("Only tree owner can update tree");
    }
    
    return repo.update(id, dto);
  },

  async remove(id: string, userId: string) {
    const tree = await repo.findById(id);
    if (!tree) return null;
    
    // Only owner can delete tree
    if (tree.user_id.toString() !== userId) {
      throw new Error("Only tree owner can delete tree");
    }
    
    return repo.delete(id);
  },

  async getLayout(id: string, userId: string) {
    const tree = await this.getOne(id, userId);
    if (!tree) return null;
    return (tree as any).settings?.node_positions || {};
  },

  async updateLayout(id: string, positions: Record<string, { x: number; y: number }>, userId: string) {
    const tree = await repo.findById(id);
    if (!tree) return null;
    const hasAccess = tree.user_id.toString() === userId ||
      await TreeMember.findOne({ tree_id: id, user_id: userId });
    if (!hasAccess) return null;
    return repo.updateNodePositions(id, positions);
  }
};
