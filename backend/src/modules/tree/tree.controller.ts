const service = require("./tree.service");
const { ok } = require("../../shared/utils/response");
const asyncHandler = require("../../shared/utils/asyncHandler");

module.exports = {
  getAll: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.getAll(req.user.id));
  }),
  getOne: asyncHandler(async (req: any, res: any) => {
    const tree = await service.getOne(req.params.id);
    return ok(res, { ...tree, my_role: req.treeRole });
  }),
  create: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.create(req.body, req.user.id));
  }),
  update: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.update(req.params.id, req.body));
  }),
  remove: asyncHandler(async (req: any, res: any) => {
    await service.remove(req.params.id);
    return ok(res, { message: "Tree deleted successfully" });
  }),
  getLayout: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.getLayout(req.params.id));
  }),
  updateLayout: asyncHandler(async (req: any, res: any) => {
    const positions = req.body.positions;
    const item = await service.updateLayout(req.params.id, positions);
    return ok(res, (item as any).settings?.node_positions ?? positions);
  }),
  importTree: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.importTree(req.params.id, req.body));
  }),
};
