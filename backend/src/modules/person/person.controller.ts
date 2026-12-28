const service = require("./person.service");
const { ok } = require("../../shared/utils/response");
const asyncHandler = require("../../shared/utils/asyncHandler");

module.exports = {
  getAll: asyncHandler(async (req: any, res: any) => {
    const data = await service.getAll(req.treeId || req.query.tree_id);
    return ok(res, data);
  }),

  getOne: asyncHandler(async (req: any, res: any) => {
    const item = await service.getOne(req.params.id);
    return ok(res, item);
  }),

  create: asyncHandler(async (req: any, res: any) => {
    const item = await service.create(req.body);
    return ok(res, item);
  }),

  update: asyncHandler(async (req: any, res: any) => {
    const item = await service.update(req.params.id, req.body);
    return ok(res, item);
  }),

  updatePosition: asyncHandler(async (req: any, res: any) => {
    const item = await service.updatePosition(req.params.id, req.body);
    return ok(res, item);
  }),

  remove: asyncHandler(async (req: any, res: any) => {
    await service.remove(req.params.id);
    return ok(res, { message: "Person deleted successfully" });
  }),

  search: asyncHandler(async (req: any, res: any) => {
    const data = await service.search(req.treeId || req.query.tree_id, req.query.q);
    return ok(res, data);
  }),
};
