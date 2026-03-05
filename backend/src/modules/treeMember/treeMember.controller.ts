const service = require("./treeMember.service");
const { ok, fail } = require("../../shared/utils/response");

async function getAll(req: any, res: any) {
  try {
    const userId = req.user?.id;
    const treeId = req.params.tree_id || req.query.tree_id;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    if (!treeId) {
      return fail(res, "tree_id is required", "MISSING_TREE_ID", 400);
    }
    const data = await service.getAll(treeId, userId);
    return ok(res, data);
  } catch (e: any) {
    return fail(res, e.message || "Failed to fetch members", "INTERNAL_ERROR", 500);
  }
}

async function invite(req: any, res: any) {
  try {
    const userId = req.user?.id;
    const treeId = req.params.tree_id || req.body.tree_id;
    const { email, role } = req.body;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    if (!treeId || !email) {
      return fail(res, "tree_id and email are required", "MISSING_PARAMS", 400);
    }
    const data = await service.invite(treeId, email, role, userId);
    return ok(res, data);
  } catch (e: any) {
    return fail(res, e.message || "Invite failed", "INVITE_ERROR", 409);
  }
}

async function updateRole(req: any, res: any) {
  try {
    const userId = req.user?.id;
    const treeId = req.params.tree_id;
    const memberUserId = req.params.user_id;
    const { role } = req.body;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    if (!role) {
      return fail(res, "role is required", "MISSING_ROLE", 400);
    }
    const data = await service.updateRole(treeId, memberUserId, role, userId);
    return ok(res, data);
  } catch (e: any) {
    return fail(res, e.message || "Update role failed", "UPDATE_ERROR", 409);
  }
}

async function remove(req: any, res: any) {
  try {
    const userId = req.user?.id;
    const treeId = req.params.tree_id;
    const memberUserId = req.params.user_id;
    if (!userId) {
      return fail(res, "Unauthorized", "UNAUTHORIZED", 401);
    }
    const result = await service.remove(treeId, memberUserId, userId);
    if (!result) {
      return fail(res, "Member not found", "NOT_FOUND", 404);
    }
    return ok(res, { message: "Member removed successfully" });
  } catch (e: any) {
    return fail(res, e.message || "Remove failed", "DELETE_ERROR", 409);
  }
}

module.exports = { getAll, invite, updateRole, remove };
