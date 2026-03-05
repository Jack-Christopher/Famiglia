const repo = require("./relationship.repository");
const Person = require("../../database/models/Person");
const Tree = require("../../database/models/Tree");
const TreeMember = require("../../database/models/TreeMember");

async function hasTreeAccess(treeId: string, userId: string): Promise<boolean> {
  const tree = await Tree.findById(treeId);
  if (!tree) return false;
  if (tree.user_id.toString() === userId) return true;
  const member = await TreeMember.findOne({ tree_id: treeId, user_id: userId });
  return !!member;
}

// Get all ancestors recursively
async function getAncestors(personId: string, visited: Set<string> = new Set()): Promise<string[]> {
  if (visited.has(personId)) return [];
  visited.add(personId);

  const relationships = await repo.findByPerson(personId);
  const ancestors: string[] = [];

  for (const rel of relationships) {
    if (rel.type === 'parent' && rel.to_person_id.toString() === personId) {
      const parentId = rel.from_person_id.toString();
      ancestors.push(parentId);
      const parentAncestors = await getAncestors(parentId, visited);
      ancestors.push(...parentAncestors);
    }
  }

  return [...new Set(ancestors)];
}

// Get all descendants recursively
async function getDescendants(personId: string, visited: Set<string> = new Set()): Promise<string[]> {
  if (visited.has(personId)) return [];
  visited.add(personId);

  const relationships = await repo.findByPerson(personId);
  const descendants: string[] = [];

  for (const rel of relationships) {
    if (rel.type === 'parent' && rel.from_person_id.toString() === personId) {
      const childId = rel.to_person_id.toString();
      descendants.push(childId);
      const childDescendants = await getDescendants(childId, visited);
      descendants.push(...childDescendants);
    }
  }

  return [...new Set(descendants)];
}

// Get siblings (share at least one parent)
async function getSiblings(personId: string, treeId: string): Promise<string[]> {
  const relationships = await repo.findByTreeAndPerson(treeId, personId);
  const parentIds: string[] = [];

  // Find all parents
  for (const rel of relationships) {
    if (rel.type === 'parent' && rel.to_person_id.toString() === personId) {
      parentIds.push(rel.from_person_id.toString());
    }
  }

  if (parentIds.length === 0) return [];

  // Find all children of these parents
  const siblingIds = new Set<string>();
  for (const parentId of parentIds) {
    const parentRels = await repo.findByTreeAndPerson(treeId, parentId);
    for (const rel of parentRels) {
      if (rel.type === 'parent' && rel.from_person_id.toString() === parentId) {
        const siblingId = rel.to_person_id.toString();
        if (siblingId !== personId) {
          siblingIds.add(siblingId);
        }
      }
    }
  }

  return Array.from(siblingIds);
}

module.exports = {
  async getAll(treeId: string, userId: string) {
    if (!await hasTreeAccess(treeId, userId)) {
      throw new Error("Access denied to this tree");
    }
    return repo.findAll(treeId);
  },

  async getOne(id: string, userId: string) {
    const rel = await repo.findById(id);
    if (!rel) return null;
    
    if (!await hasTreeAccess(rel.tree_id.toString(), userId)) {
      throw new Error("Access denied to this tree");
    }
    return rel;
  },

  async getByPerson(treeId: string, personId: string, userId: string) {
    if (!await hasTreeAccess(treeId, userId)) {
      throw new Error("Access denied to this tree");
    }
    return repo.findByTreeAndPerson(treeId, personId);
  },

  async getAncestors(treeId: string, personId: string, userId: string) {
    if (!await hasTreeAccess(treeId, userId)) {
      throw new Error("Access denied to this tree");
    }
    const person = await Person.findById(personId);
    if (!person || person.tree_id.toString() !== treeId) {
      throw new Error("Person not found in this tree");
    }
    const ancestorIds = await getAncestors(personId);
    return Person.find({ _id: { $in: ancestorIds } }).lean();
  },

  async getDescendants(treeId: string, personId: string, userId: string) {
    if (!await hasTreeAccess(treeId, userId)) {
      throw new Error("Access denied to this tree");
    }
    const person = await Person.findById(personId);
    if (!person || person.tree_id.toString() !== treeId) {
      throw new Error("Person not found in this tree");
    }
    const descendantIds = await getDescendants(personId);
    return Person.find({ _id: { $in: descendantIds } }).lean();
  },

  async getSiblings(treeId: string, personId: string, userId: string) {
    if (!await hasTreeAccess(treeId, userId)) {
      throw new Error("Access denied to this tree");
    }
    const person = await Person.findById(personId);
    if (!person || person.tree_id.toString() !== treeId) {
      throw new Error("Person not found in this tree");
    }
    const siblingIds = await getSiblings(personId, treeId);
    return Person.find({ _id: { $in: siblingIds } }).lean();
  },

  async create(dto: any, userId: string) {
    if (!await hasTreeAccess(dto.tree_id, userId)) {
      throw new Error("Access denied to this tree");
    }

    // Validate both persons exist and are in the same tree
    const fromPerson = await Person.findById(dto.from_person_id);
    const toPerson = await Person.findById(dto.to_person_id);
    
    if (!fromPerson || !toPerson) {
      throw new Error("One or both persons not found");
    }
    
    if (fromPerson.tree_id.toString() !== dto.tree_id || toPerson.tree_id.toString() !== dto.tree_id) {
      throw new Error("Both persons must be in the same tree");
    }

    if (dto.from_person_id === dto.to_person_id) {
      throw new Error("Cannot create relationship to self");
    }

    // Check for existing relationship
    const existing = await repo.findExisting(
      dto.tree_id,
      dto.from_person_id,
      dto.to_person_id,
      dto.type
    );
    if (existing) {
      throw new Error("Relationship already exists");
    }

    // Check for cycles in parent-child relationships
    if (dto.type === 'parent') {
      const descendants = await getDescendants(dto.from_person_id);
      if (descendants.includes(dto.to_person_id)) {
        throw new Error("Cannot create cycle: person is already a descendant");
      }
    }

    return repo.create(dto);
  },

  async update(id: string, dto: any, userId: string) {
    const rel = await repo.findById(id);
    if (!rel) return null;
    
    if (!await hasTreeAccess(rel.tree_id.toString(), userId)) {
      throw new Error("Access denied to this tree");
    }
    
    return repo.update(id, dto);
  },

  async remove(id: string, userId: string) {
    const rel = await repo.findById(id);
    if (!rel) return null;
    
    if (!await hasTreeAccess(rel.tree_id.toString(), userId)) {
      throw new Error("Access denied to this tree");
    }
    
    return repo.delete(id);
  }
};
