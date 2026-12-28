const Tree = require("../../database/models/Tree");
const TreeMember = require("../../database/models/TreeMember");

module.exports = {
  async findAll(userId: string) {
    // Get trees where user is owner
    const owned = await Tree.find({ user_id: userId }).lean();
    
    // Get trees where user is member
    const memberships = await TreeMember.find({ user_id: userId }).lean();
    const memberTreeIds = memberships.map((m: any) => m.tree_id);
    const memberTrees = memberTreeIds.length > 0 
      ? await Tree.find({ _id: { $in: memberTreeIds } }).lean()
      : [];
    
    // Combine and deduplicate
    const allTrees = [...owned, ...memberTrees];
    const uniqueTrees = Array.from(
      new Map(allTrees.map(t => [t._id.toString(), t])).values()
    );
    
    return uniqueTrees;
  },

  async findById(id: string) {
    return Tree.findById(id).lean();
  },

  async create(data: any) {
    return Tree.create(data);
  },

  async update(id: string, data: any) {
    return Tree.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  },

  async updateNodePositions(id: string, positions: Record<string, { x: number; y: number }>) {
    return Tree.findByIdAndUpdate(
      id,
      { "settings.node_positions": positions },
      { new: true }
    ).lean();
  },

  async delete(id: string) {
    return Tree.findByIdAndDelete(id);
  },

  async findByUserId(userId: string) {
    return Tree.find({ user_id: userId }).lean();
  }
};
