const service = require("./relationship.service");
const { ok, fail } = require("../../shared/utils/response");

async function getAll(req: any, res: any) {
  try {
    const userId = req.user?.id;
    const treeId = req.query.tree_id;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    if (!treeId) {
      return fail(res, "tree_id is required", "MISSING_TREE_ID", 400);
    }
    const data = await service.getAll(treeId, userId);
    return ok(res, data);
  } catch (e: any) {
    return fail(res, e.message || "Failed to fetch relationships", "INTERNAL_ERROR", 500);
  }
}

async function getOne(req: any, res: any) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    const item = await service.getOne(req.params.id, userId);
    if (!item) {
      return fail(res, "Relationship not found", "NOT_FOUND", 404);
    }
    return ok(res, item);
  } catch (e: any) {
    return fail(res, e.message || "Failed to fetch relationship", "INTERNAL_ERROR", 500);
  }
}

async function getByPerson(req: any, res: any) {
  try {
    const userId = req.user?.id;
    const treeId = req.query.tree_id;
    const personId = req.params.personId;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    if (!treeId) {
      return fail(res, "tree_id is required", "MISSING_TREE_ID", 400);
    }
    const data = await service.getByPerson(treeId, personId, userId);
    return ok(res, data);
  } catch (e: any) {
    return fail(res, e.message || "Failed to fetch relationships", "INTERNAL_ERROR", 500);
  }
}

async function getAncestors(req: any, res: any) {
  try {
    const userId = req.user?.id;
    const treeId = req.query.tree_id;
    const personId = req.params.personId;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    if (!treeId) {
      return fail(res, "tree_id is required", "MISSING_TREE_ID", 400);
    }
    const data = await service.getAncestors(treeId, personId, userId);
    return ok(res, data);
  } catch (e: any) {
    return fail(res, e.message || "Failed to fetch ancestors", "INTERNAL_ERROR", 500);
  }
}

async function getDescendants(req: any, res: any) {
  try {
    const userId = req.user?.id;
    const treeId = req.query.tree_id;
    const personId = req.params.personId;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    if (!treeId) {
      return fail(res, "tree_id is required", "MISSING_TREE_ID", 400);
    }
    const data = await service.getDescendants(treeId, personId, userId);
    return ok(res, data);
  } catch (e: any) {
    return fail(res, e.message || "Failed to fetch descendants", "INTERNAL_ERROR", 500);
  }
}

async function getSiblings(req: any, res: any) {
  try {
    const userId = req.user?.id;
    const treeId = req.query.tree_id;
    const personId = req.params.personId;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    if (!treeId) {
      return fail(res, "tree_id is required", "MISSING_TREE_ID", 400);
    }
    const data = await service.getSiblings(treeId, personId, userId);
    return ok(res, data);
  } catch (e: any) {
    return fail(res, e.message || "Failed to fetch siblings", "INTERNAL_ERROR", 500);
  }
}

async function create(req: any, res: any) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    const item = await service.create(req.body, userId);
    return ok(res, item);
  } catch (e: any) {
    return fail(res, e.message || "Create failed", "CREATE_ERROR", 409);
  }
}

async function update(req: any, res: any) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    const item = await service.update(req.params.id, req.body, userId);
    if (!item) {
      return fail(res, "Relationship not found", "NOT_FOUND", 404);
    }
    return ok(res, item);
  } catch (e: any) {
    return fail(res, e.message || "Update failed", "UPDATE_ERROR", 409);
  }
}

async function remove(req: any, res: any) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    const result = await service.remove(req.params.id, userId);
    if (!result) {
      return fail(res, "Relationship not found", "NOT_FOUND", 404);
    }
    return ok(res, { message: "Relationship deleted successfully" });
  } catch (e: any) {
    return fail(res, e.message || "Delete failed", "DELETE_ERROR", 409);
  }
}

module.exports = {
  getAll,
  getOne,
  getByPerson,
  getAncestors,
  getDescendants,
  getSiblings,
  create,
  update,
  remove
};
