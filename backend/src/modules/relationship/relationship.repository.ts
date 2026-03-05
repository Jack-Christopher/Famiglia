const Relationship = require("../../database/models/Relationship");

module.exports = {
  async findAll(treeId: string) {
    return Relationship.find({ tree_id: treeId }).lean();
  },

  async findById(id: string) {
    return Relationship.findById(id).lean();
  },

  async findByPerson(personId: string) {
    return Relationship.find({
      $or: [
        { from_person_id: personId },
        { to_person_id: personId }
      ]
    }).lean();
  },

  async findByTreeAndPerson(treeId: string, personId: string) {
    return Relationship.find({
      tree_id: treeId,
      $or: [
        { from_person_id: personId },
        { to_person_id: personId }
      ]
    }).lean();
  },

  async create(data: any) {
    return Relationship.create(data);
  },

  async update(id: string, data: any) {
    return Relationship.findByIdAndUpdate(id, data, { new: true }).lean();
  },

  async delete(id: string) {
    return Relationship.findByIdAndDelete(id);
  },

  async deleteByPerson(personId: string) {
    return Relationship.deleteMany({
      $or: [
        { from_person_id: personId },
        { to_person_id: personId }
      ]
    });
  },

  async findExisting(treeId: string, fromPersonId: string, toPersonId: string, type: string) {
    return Relationship.findOne({
      tree_id: treeId,
      from_person_id: fromPersonId,
      to_person_id: toPersonId,
      type
    }).lean();
  }
};
