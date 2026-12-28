const express = require("express");
const controller = require("./suggestion.controller");
const authGuard = require("../../shared/middlewares/authGuard");
const requireTreeAccess = require("../../shared/middlewares/requireTreeAccess");
const requireTreeRole = require("../../shared/middlewares/requireTreeRole");
const { loadSuggestionTree } = require("../../shared/middlewares/loadEntityTree");
const validate = require("../../shared/middlewares/validate");
const schemas = require("../../shared/validation/schemas");

const router = express.Router();

router.get(
  "/",
  authGuard,
  validate(schemas.suggestionListQuery, "query"),
  requireTreeAccess,
  controller.getAll
);
router.get("/:id", authGuard, loadSuggestionTree, requireTreeAccess, controller.getOne);
router.post(
  "/",
  authGuard,
  validate(schemas.suggestionCreate),
  requireTreeRole("suggester"),
  controller.create
);
router.post(
  "/:id/approve",
  authGuard,
  loadSuggestionTree,
  requireTreeRole("editor"),
  controller.approve
);
router.post(
  "/:id/reject",
  authGuard,
  loadSuggestionTree,
  requireTreeRole("editor"),
  controller.reject
);
router.delete("/:id", authGuard, loadSuggestionTree, requireTreeAccess, controller.remove);

module.exports = router;
export {};
