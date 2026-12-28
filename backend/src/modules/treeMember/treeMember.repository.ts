const TreeMember = require("../../database/models/TreeMember");
const User = require("../../database/models/User");

module.exports = {
  async findAll(treeId: string) {
    const members = await TreeMember.find({ tree_id: treeId }).lean();
    // Populate user details
    const userIds = members.map((m: any) => m.user_id);
    const users = await User.find({ _id: { $in: userIds } }).lean();
    const userMap = new Map(users.map((u: any) => [u._id.toString(), u]));
    
    return members.map((m: any) => {
      const user: any = userMap.get(m.user_id.toString());
      return {
        ...m,
        user: user
          ? {
              _id: user._id,
              full_name: user.full_name,
              email: user.email,
            }
          : null,
      };
    });
  },

  async findByUserId(userId: string) {
    return TreeMember.find({ user_id: userId }).lean();
  },

  async findOne(treeId: string, userId: string) {
    return TreeMember.findOne({ tree_id: treeId, user_id: userId }).lean();
  },

  async create(data: any) {
    return TreeMember.create(data);
  },

  async update(treeId: string, userId: string, data: any) {
    return TreeMember.findOneAndUpdate(
      { tree_id: treeId, user_id: userId },
      data,
      { new: true }
    ).lean();
  },

  async delete(treeId: string, userId: string) {
    return TreeMember.findOneAndDelete({ tree_id: treeId, user_id: userId });
  }
};
