const express = require("express");
const controller = require("./person.controller");
const authGuard = require("../../shared/middlewares/authGuard");
const requireTreeAccess = require("../../shared/middlewares/requireTreeAccess");
const requireTreeRole = require("../../shared/middlewares/requireTreeRole");
const { loadPersonTree } = require("../../shared/middlewares/loadEntityTree");
const validate = require("../../shared/middlewares/validate");
const schemas = require("../../shared/validation/schemas");

const router = express.Router();

router.get(
  "/",
  authGuard,
  validate(schemas.personQuery, "query"),
  requireTreeAccess,
  controller.getAll
);
router.get(
  "/search",
  authGuard,
  validate(schemas.personSearchQuery, "query"),
  requireTreeAccess,
  controller.search
);
router.get("/:id", authGuard, loadPersonTree, requireTreeAccess, controller.getOne);
router.post(
  "/",
  authGuard,
  validate(schemas.personCreate),
  requireTreeRole("editor"),
  controller.create
);
router.put(
  "/:id",
  authGuard,
  loadPersonTree,
  requireTreeRole("editor"),
  validate(schemas.personUpdate),
  controller.update
);
router.put(
  "/:id/position",
  authGuard,
  loadPersonTree,
  requireTreeRole("editor"),
  validate(schemas.personPosition),
  controller.updatePosition
);
router.delete("/:id", authGuard, loadPersonTree, requireTreeRole("editor"), controller.remove);

module.exports = router;
export {};
