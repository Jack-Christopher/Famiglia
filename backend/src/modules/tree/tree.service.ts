const repo = require("./tree.repository");
const TreeMember = require("../../database/models/TreeMember");
const Person = require("../../database/models/Person");
const Relationship = require("../../database/models/Relationship");
const Suggestion = require("../../database/models/Suggestion");
const AppError = require("../../shared/errors/AppError");

function remapPositions(
  positions: Record<string, { x: number; y: number }>,
  oldToNewId: Map<string, string>
) {
  const result: Record<string, { x: number; y: number }> = {};
  for (const [nodeId, pos] of Object.entries(positions || {})) {
    if (nodeId.startsWith("couple-")) {
      const rest = nodeId.slice("couple-".length);
      // Old person ids may contain "-", so locate the split where both sides
      // are known ids instead of assuming the first "-" is the separator.
      let mapped = false;
      for (let index = rest.indexOf("-"); index !== -1; index = rest.indexOf("-", index + 1)) {
        const id1 = rest.slice(0, index);
        const id2 = rest.slice(index + 1);
        const new1 = oldToNewId.get(id1);
        const new2 = oldToNewId.get(id2);
        if (new1 && new2) {
          const key = new1 < new2 ? `couple-${new1}-${new2}` : `couple-${new2}-${new1}`;
          result[key] = pos;
          mapped = true;
          break;
        }
      }
      if (!mapped) continue;
    } else {
      const newId = oldToNewId.get(nodeId);
      if (newId) result[newId] = pos;
    }
  }
  return result;
}

function assertValidParentGraph(parentEdges: Array<[string, string]>) {
  const children = new Map<string, string[]>();
  for (const [parentId, childId] of parentEdges) {
    if (!children.has(parentId)) children.set(parentId, []);
    children.get(parentId)!.push(childId);
  }
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const visit = (id: string) => {
    if (visiting.has(id)) {
      throw new AppError(400, "Import contains a parent cycle", "INVALID_IMPORT");
    }
    if (visited.has(id)) return;
    visiting.add(id);
    for (const childId of children.get(id) || []) visit(childId);
    visiting.delete(id);
    visited.add(id);
  };
  for (const id of children.keys()) visit(id);
}

function toImportError(error: any) {
  if (error?.statusCode) return error;
  if (error?.name === "ValidationError" || error?.name === "CastError") {
    return new AppError(400, error.message || "Invalid import data", "VALIDATION_ERROR");
  }
  return error;
}

module.exports = {
  async getAll(userId: string) {
    const trees: any[] = await repo.findAll(userId);
    const memberships = await TreeMember.find({ user_id: userId }).lean();
    const roles = new Map(memberships.map((m: any) => [m.tree_id.toString(), m.role]));
    return trees.map((tree: any) => ({
      ...tree,
      my_role:
        tree.user_id.toString() === userId
          ? "owner"
          : roles.get(tree._id.toString()) || "viewer",
    }));
  },

  async getOne(id: string) {
    const tree = await repo.findById(id);
    if (!tree) throw new AppError(404, "Tree not found", "NOT_FOUND");
    return tree;
  },

  async create(dto: any, userId: string) {
    const tree = await repo.create({
      ...dto,
      user_id: userId,
    });

    await TreeMember.create({
      tree_id: tree._id,
      user_id: userId,
      role: "owner",
    });

    return tree;
  },

  async update(id: string, dto: any) {
    const tree = await repo.findById(id);
    if (!tree) throw new AppError(404, "Tree not found", "NOT_FOUND");
    const { user_id: _ignored, ...safe } = dto;
    return repo.update(id, safe);
  },

  async remove(id: string) {
    const tree = await repo.findById(id);
    if (!tree) throw new AppError(404, "Tree not found", "NOT_FOUND");

    await Promise.all([
      Relationship.deleteMany({ tree_id: id }),
      Person.deleteMany({ tree_id: id }),
      Suggestion.deleteMany({ tree_id: id }),
      TreeMember.deleteMany({ tree_id: id }),
    ]);
    await repo.delete(id);
    return { deleted: true, id };
  },

  async getLayout(id: string) {
    const tree = await repo.findById(id);
    if (!tree) throw new AppError(404, "Tree not found", "NOT_FOUND");
    return (tree as any).settings?.node_positions || {};
  },

  async updateLayout(id: string, positions: Record<string, { x: number; y: number }>) {
    const tree = await repo.findById(id);
    if (!tree) throw new AppError(404, "Tree not found", "NOT_FOUND");
    return repo.updateNodePositions(id, positions);
  },

  /**
   * Replace all persons/relationships of a tree with a validated export payload.
   * New data is fully created before old data is removed; on failure the new
   * records are deleted and the previous state is restored.
   */
  async importTree(treeId: string, payload: any) {
    const tree = await repo.findById(treeId);
    if (!tree) throw new AppError(404, "Tree not found", "NOT_FOUND");

    const oldPersons = await Person.find({ tree_id: treeId }).lean();
    const oldRelationships = await Relationship.find({ tree_id: treeId }).lean();
    const oldLayout = (tree as any).settings?.node_positions || {};

    const seenIds = new Set<string>();
    for (const person of payload.persons) {
      if (seenIds.has(person._id)) {
        throw new AppError(400, `Duplicate person _id in import: ${person._id}`, "INVALID_IMPORT");
      }
      seenIds.add(person._id);
    }

    const relationKeys = new Set<string>();
    const parentEdges: Array<[string, string]> = [];
    for (const rel of payload.relationships) {
      if (!seenIds.has(rel.from_person_id) || !seenIds.has(rel.to_person_id)) {
        throw new AppError(
          400,
          "Relationship references a person that is not in the import file",
          "INVALID_IMPORT"
        );
      }
      if (rel.from_person_id === rel.to_person_id) {
        throw new AppError(400, "Relationship cannot reference the same person", "INVALID_IMPORT");
      }
      const key = `${rel.type}:${rel.from_person_id}:${rel.to_person_id}`;
      if (relationKeys.has(key)) {
        throw new AppError(400, "Import contains duplicate relationships", "INVALID_IMPORT");
      }
      relationKeys.add(key);
      if (rel.type === "parent") {
        parentEdges.push([rel.from_person_id, rel.to_person_id]);
      }
    }
    assertValidParentGraph(parentEdges);

    const personDocs = payload.persons.map((person: any) => ({
      tree_id: treeId,
      first_name: person.first_name,
      last_name: person.last_name ?? "",
      birth_date: person.birth_date || null,
      death_date: person.death_date || null,
      gender: person.gender ?? "unknown",
      photos: person.photos ?? [],
      notes: person.notes ?? "",
      metadata: person.metadata ?? {},
    }));

    let createdPersons: any[] = [];
    let createdRelationships: any[] = [];
    let oldRelationshipsDeleted = false;
    let oldPersonsDeleted = false;
    let layoutAttempted = false;

    try {
      createdPersons = await Person.insertMany(personDocs, { ordered: true });
      const oldToNewId = new Map<string, string>();
      payload.persons.forEach((person: any, index: number) => {
        oldToNewId.set(person._id, createdPersons[index]._id.toString());
      });

      const relationshipDocs = payload.relationships.map((rel: any) => ({
        tree_id: treeId,
        type: rel.type,
        from_person_id: oldToNewId.get(rel.from_person_id)!,
        to_person_id: oldToNewId.get(rel.to_person_id)!,
        metadata: rel.metadata,
        is_verified: rel.is_verified ?? false,
      }));
      if (relationshipDocs.length > 0) {
        createdRelationships = await Relationship.insertMany(relationshipDocs, { ordered: true });
      }

      const newPositions = remapPositions(payload.node_positions || {}, oldToNewId);
      layoutAttempted = true;
      await repo.updateNodePositions(treeId, newPositions);

      const oldRelationshipIds = oldRelationships.map((rel: any) => rel._id);
      if (oldRelationshipIds.length > 0) {
        await Relationship.deleteMany({ _id: { $in: oldRelationshipIds } });
      }
      oldRelationshipsDeleted = true;

      const oldPersonIds = oldPersons.map((person: any) => person._id);
      if (oldPersonIds.length > 0) {
        await Person.deleteMany({ _id: { $in: oldPersonIds } });
      }
      oldPersonsDeleted = true;

      return {
        persons_created: createdPersons.length,
        relationships_created: createdRelationships.length,
        node_positions: newPositions,
      };
    } catch (error: any) {
      try {
        const newRelationshipIds = createdRelationships.map((rel: any) => rel._id);
        if (newRelationshipIds.length > 0) {
          await Relationship.deleteMany({ _id: { $in: newRelationshipIds } });
        }
        const newPersonIds = createdPersons.map((person: any) => person._id);
        if (newPersonIds.length > 0) {
          await Person.deleteMany({ _id: { $in: newPersonIds } });
        }
        if (oldRelationshipsDeleted && oldRelationships.length > 0) {
          await Relationship.insertMany(oldRelationships, { ordered: false });
        }
        if (oldPersonsDeleted && oldPersons.length > 0) {
          await Person.insertMany(oldPersons, { ordered: false });
        }
        if (layoutAttempted) {
          await repo.updateNodePositions(treeId, oldLayout);
        }
      } catch (cleanupError) {
        console.error("Import rollback failed", cleanupError);
      }
      throw toImportError(error);
    }
  },
};
