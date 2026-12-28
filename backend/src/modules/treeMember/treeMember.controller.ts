const service = require("./treeMember.service");
const { ok } = require("../../shared/utils/response");
const asyncHandler = require("../../shared/utils/asyncHandler");

module.exports = {
  getAll: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.getAll(req.params.tree_id));
  }),
  invite: asyncHandler(async (req: any, res: any) => {
    const { email, role } = req.body;
    return ok(res, await service.invite(req.params.tree_id, email, role, req.user.id));
  }),
  updateRole: asyncHandler(async (req: any, res: any) => {
    return ok(
      res,
      await service.updateRole(
        req.params.tree_id,
        req.params.user_id,
        req.body.role,
        req.user.id
      )
    );
  }),
  remove: asyncHandler(async (req: any, res: any) => {
    await service.remove(req.params.tree_id, req.params.user_id, req.user.id);
    return ok(res, { message: "Member removed successfully" });
  }),
};
