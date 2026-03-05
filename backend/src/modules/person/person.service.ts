const repo = require("./person.repository");
const Tree = require("../../database/models/Tree");
const TreeMember = require("../../database/models/TreeMember");

async function hasTreeAccess(treeId: string, userId: string): Promise<boolean> {
  const tree = await Tree.findById(treeId);
  if (!tree) return false;
  
  // Check if user is owner
  if (tree.user_id.toString() === userId) return true;
  
  // Check if user is member
  const member = await TreeMember.findOne({ tree_id: treeId, user_id: userId });
  return !!member;
}

module.exports = {
  async getAll(treeId: string, userId: string) {
    if (!await hasTreeAccess(treeId, userId)) {
      throw new Error("Access denied to this tree");
    }
    return repo.findAll(treeId);
  },

  async getOne(id: string, userId: string) {
    const person = await repo.findById(id);
    if (!person) return null;
    
    if (!await hasTreeAccess(person.tree_id.toString(), userId)) {
      throw new Error("Access denied to this tree");
    }
    return person;
  },

  async create(dto: any, userId: string) {
    if (!await hasTreeAccess(dto.tree_id, userId)) {
      throw new Error("Access denied to this tree");
    }
    return repo.create(dto);
  },

  async update(id: string, dto: any, userId: string) {
    const person = await repo.findById(id);
    if (!person) return null;
    
    if (!await hasTreeAccess(person.tree_id.toString(), userId)) {
      throw new Error("Access denied to this tree");
    }
    
    return repo.update(id, dto);
  },

  async updatePosition(id: string, position: { x: number; y: number }, userId: string) {
    const person = await repo.findById(id);
    if (!person) return null;
    
    if (!await hasTreeAccess(person.tree_id.toString(), userId)) {
      throw new Error("Access denied to this tree");
    }
    
    return repo.updatePosition(id, position);
  },

  async remove(id: string, userId: string) {
    const person = await repo.findById(id);
    if (!person) return null;
    
    if (!await hasTreeAccess(person.tree_id.toString(), userId)) {
      throw new Error("Access denied to this tree");
    }
    
    return repo.delete(id);
  },

  async search(treeId: string, query: string, userId: string) {
    if (!await hasTreeAccess(treeId, userId)) {
      throw new Error("Access denied to this tree");
    }
    return repo.search(treeId, query);
  }
};
