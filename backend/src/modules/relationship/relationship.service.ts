const repo = require("./relationship.repository");
const Person = require("../../database/models/Person");
const AppError = require("../../shared/errors/AppError");

async function getAncestors(personId: string, treeId: string, visited: Set<string> = new Set()): Promise<string[]> {
  if (visited.has(personId)) return [];
  visited.add(personId);

  const relationships = await repo.findByTreeAndPerson(treeId, personId);
  const ancestors: string[] = [];

  for (const rel of relationships) {
    if (rel.type === "parent" && rel.to_person_id.toString() === personId) {
      const parentId = rel.from_person_id.toString();
      ancestors.push(parentId);
      ancestors.push(...(await getAncestors(parentId, treeId, visited)));
    }
  }

  return [...new Set(ancestors)];
}

async function getDescendants(personId: string, treeId: string, visited: Set<string> = new Set()): Promise<string[]> {
  if (visited.has(personId)) return [];
  visited.add(personId);

  const relationships = await repo.findByTreeAndPerson(treeId, personId);
  const descendants: string[] = [];

  for (const rel of relationships) {
    if (rel.type === "parent" && rel.from_person_id.toString() === personId) {
      const childId = rel.to_person_id.toString();
      descendants.push(childId);
      descendants.push(...(await getDescendants(childId, treeId, visited)));
    }
  }

  return [...new Set(descendants)];
}

async function getSiblings(personId: string, treeId: string): Promise<string[]> {
  const relationships = await repo.findByTreeAndPerson(treeId, personId);
  const parentIds: string[] = [];

  for (const rel of relationships) {
    if (rel.type === "parent" && rel.to_person_id.toString() === personId) {
      parentIds.push(rel.from_person_id.toString());
    }
  }

  if (parentIds.length === 0) return [];

  const siblingIds = new Set<string>();
  for (const parentId of parentIds) {
    const parentRels = await repo.findByTreeAndPerson(treeId, parentId);
    for (const rel of parentRels) {
      if (rel.type === "parent" && rel.from_person_id.toString() === parentId) {
        const siblingId = rel.to_person_id.toString();
        if (siblingId !== personId) siblingIds.add(siblingId);
      }
    }
  }

  return Array.from(siblingIds);
}

async function assertPersonsInTree(treeId: string, fromId: string, toId: string) {
  if (fromId === toId) {
    throw new AppError(400, "Cannot create relationship to self", "INVALID_RELATIONSHIP");
  }
  const fromPerson = await Person.findById(fromId);
  const toPerson = await Person.findById(toId);
  if (!fromPerson || !toPerson) {
    throw new AppError(404, "One or both persons not found", "NOT_FOUND");
  }
  if (fromPerson.tree_id.toString() !== treeId || toPerson.tree_id.toString() !== treeId) {
    throw new AppError(400, "Both persons must be in the same tree", "INVALID_TREE");
  }
}

module.exports = {
  async getAll(treeId: string) {
    return repo.findAll(treeId);
  },

  async getOne(id: string) {
    const rel = await repo.findById(id);
    if (!rel) throw new AppError(404, "Relationship not found", "NOT_FOUND");
    return rel;
  },

  async getByPerson(treeId: string, personId: string) {
    return repo.findByTreeAndPerson(treeId, personId);
  },

  async getAncestors(treeId: string, personId: string) {
    const ancestorIds = await getAncestors(personId, treeId);
    return Person.find({ _id: { $in: ancestorIds } }).lean();
  },

  async getDescendants(treeId: string, personId: string) {
    const descendantIds = await getDescendants(personId, treeId);
    return Person.find({ _id: { $in: descendantIds } }).lean();
  },

  async getSiblings(treeId: string, personId: string) {
    const siblingIds = await getSiblings(personId, treeId);
    return Person.find({ _id: { $in: siblingIds } }).lean();
  },

  async create(dto: any) {
    await assertPersonsInTree(dto.tree_id, dto.from_person_id, dto.to_person_id);

    const existing = await repo.findExisting(
      dto.tree_id,
      dto.from_person_id,
      dto.to_person_id,
      dto.type
    );
    if (existing) {
      throw new AppError(409, "Relationship already exists", "DUPLICATE");
    }

    if (dto.type === "parent") {
      const descendants = await getDescendants(dto.from_person_id, dto.tree_id);
      if (descendants.includes(dto.to_person_id)) {
        throw new AppError(400, "Cannot create cycle: person is already a descendant", "CYCLE");
      }
    }

    return repo.create(dto);
  },

  async update(id: string, dto: any) {
    const rel = await repo.findById(id);
    if (!rel) throw new AppError(404, "Relationship not found", "NOT_FOUND");

    const { tree_id: _ignored, ...safe } = dto;
    const next = {
      type: safe.type ?? rel.type,
      from_person_id: safe.from_person_id ?? rel.from_person_id.toString(),
      to_person_id: safe.to_person_id ?? rel.to_person_id.toString(),
      is_verified: safe.is_verified,
      metadata: safe.metadata,
    };

    await assertPersonsInTree(rel.tree_id.toString(), next.from_person_id, next.to_person_id);

    const duplicate = await repo.findExisting(
      rel.tree_id.toString(),
      next.from_person_id,
      next.to_person_id,
      next.type
    );
    if (duplicate && duplicate._id.toString() !== id) {
      throw new AppError(409, "Relationship already exists", "DUPLICATE");
    }

    if (next.type === "parent") {
      const descendants = await getDescendants(next.from_person_id, rel.tree_id.toString());
      if (descendants.includes(next.to_person_id)) {
        throw new AppError(400, "Cannot create cycle: person is already a descendant", "CYCLE");
      }
    }

    const payload: any = {};
    if (safe.type !== undefined) payload.type = safe.type;
    if (safe.from_person_id !== undefined) payload.from_person_id = safe.from_person_id;
    if (safe.to_person_id !== undefined) payload.to_person_id = safe.to_person_id;
    if (safe.is_verified !== undefined) payload.is_verified = safe.is_verified;
    if (safe.metadata !== undefined) payload.metadata = safe.metadata;

    return repo.update(id, payload);
  },

  async remove(id: string) {
    const rel = await repo.findById(id);
    if (!rel) throw new AppError(404, "Relationship not found", "NOT_FOUND");
    await repo.delete(id);
    return { deleted: true, id };
  },
};
