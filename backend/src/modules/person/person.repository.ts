const Person = require("../../database/models/Person");
const { escapeRegExp } = require("../../shared/utils/escapeRegExp");

module.exports = {
  async findAll(treeId: string) {
    return Person.find({ tree_id: treeId }).lean();
  },

  async findById(id: string) {
    return Person.findById(id).lean();
  },

  async create(data: any) {
    return Person.create(data);
  },

  async update(id: string, data: any) {
    return Person.findByIdAndUpdate(id, { $set: data }, { new: true }).lean();
  },

  async delete(id: string) {
    return Person.findByIdAndDelete(id);
  },

  async deleteByTree(treeId: string) {
    return Person.deleteMany({ tree_id: treeId });
  },

  async updatePosition(id: string, position: { x: number; y: number }) {
    return Person.findByIdAndUpdate(id, { position }, { new: true }).lean();
  },

  async search(treeId: string, query: string) {
    const regex = new RegExp(escapeRegExp(query), "i");
    return Person.find({
      tree_id: treeId,
      $or: [{ first_name: regex }, { last_name: regex }],
    }).lean();
  },
};
