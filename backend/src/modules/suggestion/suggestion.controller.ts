const service = require("./suggestion.service");
const { ok } = require("../../shared/utils/response");
const asyncHandler = require("../../shared/utils/asyncHandler");

module.exports = {
  getAll: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.getAll(req.treeId || req.query.tree_id, req.query.status));
  }),
  getOne: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.getOne(req.params.id));
  }),
  create: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.create(req.body, req.user.id));
  }),
  approve: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.approve(req.params.id, req.user.id));
  }),
  reject: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.reject(req.params.id, req.user.id));
  }),
  remove: asyncHandler(async (req: any, res: any) => {
    await service.remove(req.params.id, req.user.id);
    return ok(res, { message: "Suggestion deleted successfully" });
  }),
};
