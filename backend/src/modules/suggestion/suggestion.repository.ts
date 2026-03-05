const Suggestion = require("../../database/models/Suggestion");

module.exports = {
  async findAll(treeId: string, status?: string) {
    const query: any = { tree_id: treeId };
    if (status) {
      query.status = status;
    }
    return Suggestion.find(query).sort({ created_at: -1 }).lean();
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

  async delete(id: string) {
    return Suggestion.findByIdAndDelete(id);
  }
};
