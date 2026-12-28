const Suggestion = require("../../database/models/Suggestion");

module.exports = {
  async findAll(treeId: string, status?: string) {
    const query: any = { tree_id: treeId };
    if (status) {
      query.status = status;
    }
    return Suggestion.find(query)
      .populate("suggested_by", "full_name email")
      .populate("reviewed_by", "full_name email")
      .sort({ created_at: -1 })
      .lean();
  },

  async findById(id: string) {
    return Suggestion.findById(id).lean();
  },

  async create(data: any) {
    return Suggestion.create(data);
  },

  async update(id: string, data: any) {
    return Suggestion.findByIdAndUpdate(id, data, { new: true }).lean();
  },

  /** Atomically transition a pending suggestion to a reviewed status. */
  async claimPending(id: string, data: any) {
    return Suggestion.findOneAndUpdate(
      { _id: id, status: "pending" },
      { $set: data },
      { new: true }
    ).lean();
  },

  /** Revert a claim when applying the suggestion failed. */
  async releaseClaim(id: string) {
    return Suggestion.findByIdAndUpdate(
      id,
      { $set: { status: "pending" }, $unset: { reviewed_by: 1, reviewed_at: 1 } },
      { new: true }
    ).lean();
  },

  async delete(id: string) {
    return Suggestion.findByIdAndDelete(id);
  },
};
