const repo = require("./suggestion.repository");
const Person = require("../../database/models/Person");
const Relationship = require("../../database/models/Relationship");
const Tree = require("../../database/models/Tree");
const personService = require("../person/person.service");
const relationshipService = require("../relationship/relationship.service");
const schemas = require("../../shared/validation/schemas");
const AppError = require("../../shared/errors/AppError");

function validateData(schema: any, data: any) {
  const { error, value } = schema.validate(data ?? {}, {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
  });
  if (error) {
    const message = error.details.map((d: any) => d.message).join("; ");
    throw new AppError(400, message, "VALIDATION_ERROR");
  }
  return value;
}

/**
 * Validate and normalize the payload of a suggestion. `delete` actions do not
 * require data; create/update payloads are validated with the same rules used
 * by the direct person/relationship endpoints.
 */
function validateSuggestionData(entity: string, type: string, data: any) {
  if (type === "delete") return {};
  if (entity === "person") {
    return validateData(
      type === "create" ? schemas.suggestionPersonCreate : schemas.suggestionPersonUpdate,
      data
    );
  }
  return validateData(
    type === "create" ? schemas.suggestionRelationshipCreate : schemas.suggestionRelationshipUpdate,
    data
  );
}

async function assertPersonInTree(personId: string, treeId: string) {
  const person = await Person.findById(personId);
  if (!person || person.tree_id.toString() !== treeId) {
    throw new AppError(404, "Person not found in this tree", "NOT_FOUND");
  }
  return person;
}

async function assertRelationshipInTree(relationshipId: string, treeId: string) {
  const relationship = await Relationship.findById(relationshipId);
  if (!relationship || relationship.tree_id.toString() !== treeId) {
    throw new AppError(404, "Relationship not found in this tree", "NOT_FOUND");
  }
  return relationship;
}

function toAppError(error: any) {
  if (error?.statusCode) return error;
  if (error?.name === "ValidationError" || error?.name === "CastError") {
    return new AppError(400, error.message || "Invalid suggestion data", "VALIDATION_ERROR");
  }
  if (error?.code === 11000) {
    return new AppError(409, "Suggestion conflicts with existing data", "CONFLICT");
  }
  return error;
}

module.exports = {
  async getAll(treeId: string, status?: string) {
    return repo.findAll(treeId, status);
  },

  async getOne(id: string) {
    const suggestion = await repo.findById(id);
    if (!suggestion) throw new AppError(404, "Suggestion not found", "NOT_FOUND");
    return suggestion;
  },

  async create(dto: any, userId: string) {
    const entity = dto.entity;
    if (entity === "person" && dto.type !== "create") {
      if (!dto.person_id) {
        throw new AppError(400, "person_id is required for person update/delete", "VALIDATION_ERROR");
      }
      await assertPersonInTree(dto.person_id, dto.tree_id);
    }
    if (entity === "relationship" && dto.type !== "create") {
      if (!dto.relationship_id) {
        throw new AppError(
          400,
          "relationship_id is required for relationship update/delete",
          "VALIDATION_ERROR"
        );
      }
      await assertRelationshipInTree(dto.relationship_id, dto.tree_id);
    }

    const data = validateSuggestionData(entity, dto.type, dto.data);

    if (entity === "relationship" && dto.type === "create") {
      // Validate references early so users get immediate feedback.
      await assertPersonInTree(data.from_person_id, dto.tree_id);
      await assertPersonInTree(data.to_person_id, dto.tree_id);
      if (data.from_person_id === data.to_person_id) {
        throw new AppError(400, "Cannot create relationship to self", "INVALID_RELATIONSHIP");
      }
    }

    return repo.create({
      tree_id: dto.tree_id,
      entity,
      type: dto.type,
      person_id: entity === "person" ? dto.person_id : undefined,
      relationship_id: entity === "relationship" ? dto.relationship_id : undefined,
      data,
      suggested_by: userId,
      status: "pending",
    });
  },

  async approve(id: string, userId: string) {
    const suggestion = await repo.findById(id);
    if (!suggestion) throw new AppError(404, "Suggestion not found", "NOT_FOUND");
    if (suggestion.status !== "pending") {
      throw new AppError(409, "Suggestion is not pending", "INVALID_STATUS");
    }

    const treeId = suggestion.tree_id.toString();
    const entity = suggestion.entity || suggestion.data?.entity;
    if (!entity || !["person", "relationship"].includes(entity)) {
      throw new AppError(
        400,
        "Suggestion entity must be 'person' or 'relationship'",
        "INVALID_SUGGESTION"
      );
    }

    const rawData =
      suggestion.data && typeof suggestion.data === "object"
        ? (({ entity: _e, action: _a, ...rest }: any) => rest)(suggestion.data)
        : {};
    const data = validateSuggestionData(entity, suggestion.type, rawData);

    // Claim the suggestion atomically so two concurrent approvals cannot both apply it.
    const claimed = await repo.claimPending(id, {
      status: "approved",
      reviewed_by: userId,
      reviewed_at: new Date(),
    });
    if (!claimed) {
      throw new AppError(409, "Suggestion is not pending", "INVALID_STATUS");
    }

    try {
      if (suggestion.type === "create") {
        if (entity === "person") {
          await personService.create({ ...data, tree_id: treeId });
        } else {
          await relationshipService.create({ ...data, tree_id: treeId });
        }
      } else if (suggestion.type === "update") {
        if (entity === "person") {
          if (!suggestion.person_id) {
            throw new AppError(400, "person_id required for person update", "INVALID_SUGGESTION");
          }
          await assertPersonInTree(suggestion.person_id.toString(), treeId);
          await personService.update(suggestion.person_id.toString(), data);
        } else {
          if (!suggestion.relationship_id) {
            throw new AppError(
              400,
              "relationship_id required for relationship update",
              "INVALID_SUGGESTION"
            );
          }
          await assertRelationshipInTree(suggestion.relationship_id.toString(), treeId);
          await relationshipService.update(suggestion.relationship_id.toString(), data);
        }
      } else if (suggestion.type === "delete") {
        if (entity === "person") {
          if (!suggestion.person_id) {
            throw new AppError(400, "person_id required for person delete", "INVALID_SUGGESTION");
          }
          await assertPersonInTree(suggestion.person_id.toString(), treeId);
          await personService.remove(suggestion.person_id.toString());
        } else {
          if (!suggestion.relationship_id) {
            throw new AppError(
              400,
              "relationship_id required for relationship delete",
              "INVALID_SUGGESTION"
            );
          }
          await assertRelationshipInTree(suggestion.relationship_id.toString(), treeId);
          await relationshipService.remove(suggestion.relationship_id.toString());
        }
      }
    } catch (error: any) {
      await repo.releaseClaim(id);
      throw toAppError(error);
    }

    return claimed;
  },

  async reject(id: string, userId: string) {
    const rejected = await repo.claimPending(id, {
      status: "rejected",
      reviewed_by: userId,
      reviewed_at: new Date(),
    });
    if (!rejected) {
      const exists = await repo.findById(id);
      if (!exists) throw new AppError(404, "Suggestion not found", "NOT_FOUND");
      throw new AppError(409, "Suggestion is not pending", "INVALID_STATUS");
    }
    return rejected;
  },

  async remove(id: string, userId: string) {
    const suggestion = await repo.findById(id);
    if (!suggestion) throw new AppError(404, "Suggestion not found", "NOT_FOUND");

    const tree = await Tree.findById(suggestion.tree_id);
    const isOwner = tree && tree.user_id.toString() === userId;
    const isAuthor = suggestion.suggested_by?.toString() === userId;
    const isReviewer = suggestion.reviewed_by?.toString() === userId;

    if (!isOwner && !isAuthor && !isReviewer) {
      throw new AppError(403, "You don't have permission to delete this suggestion", "FORBIDDEN");
    }

    await repo.delete(id);
    return { deleted: true, id };
  },
};
