const service = require("./relationship.service");
const { ok } = require("../../shared/utils/response");
const asyncHandler = require("../../shared/utils/asyncHandler");

module.exports = {
  getAll: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.getAll(req.treeId || req.query.tree_id));
  }),
  getOne: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.getOne(req.params.id));
  }),
  getByPerson: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.getByPerson(req.treeId, req.params.personId));
  }),
  getAncestors: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.getAncestors(req.treeId, req.params.personId));
  }),
  getDescendants: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.getDescendants(req.treeId, req.params.personId));
  }),
  getSiblings: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.getSiblings(req.treeId, req.params.personId));
  }),
  create: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.create(req.body));
  }),
  update: asyncHandler(async (req: any, res: any) => {
    return ok(res, await service.update(req.params.id, req.body));
  }),
  remove: asyncHandler(async (req: any, res: any) => {
    await service.remove(req.params.id);
    return ok(res, { message: "Relationship deleted successfully" });
  }),
};
