const service = require("./person.service");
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
    return fail(res, e.message || "Failed to fetch persons", "INTERNAL_ERROR", 500);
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
      return fail(res, "Person not found", "NOT_FOUND", 404);
    }
    return ok(res, item);
  } catch (e: any) {
    return fail(res, e.message || "Failed to fetch person", "INTERNAL_ERROR", 500);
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
      return fail(res, "Person not found", "NOT_FOUND", 404);
    }
    return ok(res, item);
  } catch (e: any) {
    return fail(res, e.message || "Update failed", "UPDATE_ERROR", 409);
  }
}

async function updatePosition(req: any, res: any) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    const item = await service.updatePosition(req.params.id, req.body, userId);
    if (!item) {
      return fail(res, "Person not found", "NOT_FOUND", 404);
    }
    return ok(res, item);
  } catch (e: any) {
    return fail(res, e.message || "Update position failed", "UPDATE_ERROR", 409);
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
      return fail(res, "Person not found", "NOT_FOUND", 404);
    }
    return ok(res, { message: "Person deleted successfully" });
  } catch (e: any) {
    return fail(res, e.message || "Delete failed", "DELETE_ERROR", 409);
  }
}

async function search(req: any, res: any) {
  try {
    const userId = req.user?.id;
    const treeId = req.query.tree_id;
    const query = req.query.q;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    if (!treeId || !query) {
      return fail(res, "tree_id and q are required", "MISSING_PARAMS", 400);
    }
    const data = await service.search(treeId, query, userId);
    return ok(res, data);
  } catch (e: any) {
    return fail(res, e.message || "Search failed", "SEARCH_ERROR", 500);
  }
}

module.exports = { getAll, getOne, create, update, updatePosition, remove, search };
