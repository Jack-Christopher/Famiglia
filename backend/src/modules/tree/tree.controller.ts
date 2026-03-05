const service = require("./tree.service");
const { ok, fail } = require("../../shared/utils/response");

async function getAll(req: any, res: any) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    const data = await service.getAll(userId);
    return ok(res, data);
  } catch (e: any) {
    return fail(res, e.message || "Failed to fetch trees", "INTERNAL_ERROR", 500);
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
      return fail(res, "Tree not found or access denied", "NOT_FOUND", 404);
    }
    return ok(res, item);
  } catch (e: any) {
    return fail(res, e.message || "Failed to fetch tree", "INTERNAL_ERROR", 500);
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
      return fail(res, "Tree not found or access denied", "NOT_FOUND", 404);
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
      return fail(res, "Tree not found or access denied", "NOT_FOUND", 404);
    }
    return ok(res, { message: "Tree deleted successfully" });
  } catch (e: any) {
    return fail(res, e.message || "Delete failed", "DELETE_ERROR", 409);
  }
}

async function getLayout(req: any, res: any) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    const positions = await service.getLayout(req.params.id, userId);
    if (positions === null) {
      return fail(res, "Tree not found or access denied", "NOT_FOUND", 404);
    }
    return ok(res, positions);
  } catch (e: any) {
    return fail(res, e.message || "Failed to fetch layout", "INTERNAL_ERROR", 500);
  }
}

async function updateLayout(req: any, res: any) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    const positions = req.body?.positions ?? req.body;
    const item = await service.updateLayout(req.params.id, positions, userId);
    if (!item) {
      return fail(res, "Tree not found or access denied", "NOT_FOUND", 404);
    }
    return ok(res, (item as any).settings?.node_positions ?? positions);
  } catch (e: any) {
    return fail(res, e.message || "Failed to save layout", "INTERNAL_ERROR", 500);
  }
}

module.exports = { getAll, getOne, create, update, remove, getLayout, updateLayout };
