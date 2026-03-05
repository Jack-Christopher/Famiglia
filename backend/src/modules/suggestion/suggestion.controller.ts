const service = require("./suggestion.service");
const { ok, fail } = require("../../shared/utils/response");

async function getAll(req: any, res: any) {
  try {
    const userId = req.user?.id;
    const treeId = req.query.tree_id;
    const status = req.query.status;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    if (!treeId) {
      return fail(res, "tree_id is required", "MISSING_TREE_ID", 400);
    }
    const data = await service.getAll(treeId, userId, status);
    return ok(res, data);
  } catch (e: any) {
    return fail(res, e.message || "Failed to fetch suggestions", "INTERNAL_ERROR", 500);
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
      return fail(res, "Suggestion not found", "NOT_FOUND", 404);
    }
    return ok(res, item);
  } catch (e: any) {
    return fail(res, e.message || "Failed to fetch suggestion", "INTERNAL_ERROR", 500);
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

async function approve(req: any, res: any) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    const item = await service.approve(req.params.id, userId);
    return ok(res, item);
  } catch (e: any) {
    return fail(res, e.message || "Approve failed", "APPROVE_ERROR", 409);
  }
}

async function reject(req: any, res: any) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    const item = await service.reject(req.params.id, userId);
    return ok(res, item);
  } catch (e: any) {
    return fail(res, e.message || "Reject failed", "REJECT_ERROR", 409);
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
      return fail(res, "Suggestion not found", "NOT_FOUND", 404);
    }
    return ok(res, { message: "Suggestion deleted successfully" });
  } catch (e: any) {
    return fail(res, e.message || "Delete failed", "DELETE_ERROR", 409);
  }
}

module.exports = { getAll, getOne, create, approve, reject, remove };
