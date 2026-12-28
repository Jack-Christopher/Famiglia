const express = require("express");
const controller = require("./treeMember.controller");
const authGuard = require("../../shared/middlewares/authGuard");
const requireTreeAccess = require("../../shared/middlewares/requireTreeAccess");
const requireTreeRole = require("../../shared/middlewares/requireTreeRole");
const validate = require("../../shared/middlewares/validate");
const schemas = require("../../shared/validation/schemas");

const router = express.Router();

router.get("/tree/:tree_id", authGuard, requireTreeAccess, controller.getAll);
router.post(
  "/tree/:tree_id/invite",
  authGuard,
  requireTreeRole("admin"),
  validate(schemas.inviteMember),
  controller.invite
);
router.put(
  "/tree/:tree_id/user/:user_id/role",
  authGuard,
  requireTreeRole("admin"),
  validate(schemas.updateMemberRole),
  controller.updateRole
);
router.delete(
  "/tree/:tree_id/user/:user_id",
  authGuard,
  requireTreeRole("admin"),
  controller.remove
);

module.exports = router;
export {};
