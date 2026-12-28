const express = require("express");
const controller = require("./tree.controller");
const authGuard = require("../../shared/middlewares/authGuard");
const requireTreeAccess = require("../../shared/middlewares/requireTreeAccess");
const requireTreeRole = require("../../shared/middlewares/requireTreeRole");
const validate = require("../../shared/middlewares/validate");
const schemas = require("../../shared/validation/schemas");

const router = express.Router();

router.get("/", authGuard, controller.getAll);
router.post("/", authGuard, validate(schemas.treeCreate), controller.create);
router.get("/:id", authGuard, requireTreeAccess, controller.getOne);
router.get("/:id/layout", authGuard, requireTreeAccess, controller.getLayout);
router.put(
  "/:id/layout",
  authGuard,
  requireTreeRole("editor"),
  validate(schemas.treeLayout),
  controller.updateLayout
);
router.post(
  "/:id/import",
  authGuard,
  requireTreeRole("editor"),
  validate(schemas.treeImport),
  controller.importTree
);
router.put(
  "/:id",
  authGuard,
  requireTreeRole("owner"),
  validate(schemas.treeUpdate),
  controller.update
);
router.delete("/:id", authGuard, requireTreeRole("owner"), controller.remove);

module.exports = router;
export {};
