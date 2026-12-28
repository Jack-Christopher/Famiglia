const express = require("express");
const controller = require("./relationship.controller");
const authGuard = require("../../shared/middlewares/authGuard");
const requireTreeAccess = require("../../shared/middlewares/requireTreeAccess");
const requireTreeRole = require("../../shared/middlewares/requireTreeRole");
const {
  loadRelationshipTree,
  loadPersonIdTree,
} = require("../../shared/middlewares/loadEntityTree");
const validate = require("../../shared/middlewares/validate");
const schemas = require("../../shared/validation/schemas");

const router = express.Router();

router.get(
  "/",
  authGuard,
  validate(schemas.relationshipListQuery, "query"),
  requireTreeAccess,
  controller.getAll
);
router.get(
  "/person/:personId",
  authGuard,
  loadPersonIdTree,
  requireTreeAccess,
  controller.getByPerson
);
router.get(
  "/person/:personId/ancestors",
  authGuard,
  loadPersonIdTree,
  requireTreeAccess,
  controller.getAncestors
);
router.get(
  "/person/:personId/descendants",
  authGuard,
  loadPersonIdTree,
  requireTreeAccess,
  controller.getDescendants
);
router.get(
  "/person/:personId/siblings",
  authGuard,
  loadPersonIdTree,
  requireTreeAccess,
  controller.getSiblings
);
router.get("/:id", authGuard, loadRelationshipTree, requireTreeAccess, controller.getOne);
router.post(
  "/",
  authGuard,
  validate(schemas.relationshipCreate),
  requireTreeRole("editor"),
  controller.create
);
router.put(
  "/:id",
  authGuard,
  loadRelationshipTree,
  requireTreeRole("editor"),
  validate(schemas.relationshipUpdate),
  controller.update
);
router.delete(
  "/:id",
  authGuard,
  loadRelationshipTree,
  requireTreeRole("editor"),
  controller.remove
);

module.exports = router;
export {};
