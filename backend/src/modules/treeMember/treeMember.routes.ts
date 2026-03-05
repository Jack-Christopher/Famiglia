const express = require("express");
const controller = require("./treeMember.controller");
const authGuard = require("../../shared/middlewares/authGuard");

const router = express.Router();
router.get("/tree/:tree_id", authGuard, controller.getAll);
router.post("/tree/:tree_id/invite", authGuard, controller.invite);
router.put("/tree/:tree_id/user/:user_id/role", authGuard, controller.updateRole);
router.delete("/tree/:tree_id/user/:user_id", authGuard, controller.remove);

module.exports = router;
export {};