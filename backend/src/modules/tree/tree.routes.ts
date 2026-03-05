const express = require("express");
const controller = require("./tree.controller");
const authGuard = require("../../shared/middlewares/authGuard");

const router = express.Router();
router.get("/", authGuard, controller.getAll);
router.get("/:id", authGuard, controller.getOne);
router.get("/:id/layout", authGuard, controller.getLayout);
router.put("/:id/layout", authGuard, controller.updateLayout);
router.post("/", authGuard, controller.create);
router.put("/:id", authGuard, controller.update);
router.delete("/:id", authGuard, controller.remove);

module.exports = router;
export {};