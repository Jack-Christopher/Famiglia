const Person = require("../../database/models/Person");
const Relationship = require("../../database/models/Relationship");
const Suggestion = require("../../database/models/Suggestion");
const AppError = require("../errors/AppError");

async function loadPersonTree(req: any, _res: any, next: any) {
  try {
    const person = await Person.findById(req.params.id);
    if (!person) {
      throw new AppError(404, "Person not found", "NOT_FOUND");
    }
    req.person = person;
    req.treeId = person.tree_id.toString();
    return next();
  } catch (error) {
    return next(error);
  }
}

async function loadRelationshipTree(req: any, _res: any, next: any) {
  try {
    const relationship = await Relationship.findById(req.params.id);
    if (!relationship) {
      throw new AppError(404, "Relationship not found", "NOT_FOUND");
    }
    req.relationship = relationship;
    req.treeId = relationship.tree_id.toString();
    return next();
  } catch (error) {
    return next(error);
  }
}

async function loadSuggestionTree(req: any, _res: any, next: any) {
  try {
    const suggestion = await Suggestion.findById(req.params.id);
    if (!suggestion) {
      throw new AppError(404, "Suggestion not found", "NOT_FOUND");
    }
    req.suggestion = suggestion;
    req.treeId = suggestion.tree_id.toString();
    return next();
  } catch (error) {
    return next(error);
  }
}

/** For relationship routes keyed by personId + tree_id query */
async function loadPersonIdTree(req: any, _res: any, next: any) {
  try {
    const personId = req.params.personId;
    const treeId = req.query.tree_id as string | undefined;
    if (!treeId) {
      throw new AppError(400, "tree_id is required", "MISSING_TREE_ID");
    }
    const person = await Person.findById(personId);
    if (!person || person.tree_id.toString() !== treeId) {
      throw new AppError(404, "Person not found in this tree", "NOT_FOUND");
    }
    req.person = person;
    req.treeId = treeId;
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  loadPersonTree,
  loadRelationshipTree,
  loadSuggestionTree,
  loadPersonIdTree,
};
export {};
