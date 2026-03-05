const express = require("express");
const controller = require("./person.controller");
const authGuard = require("../../shared/middlewares/authGuard");

const router = express.Router();
router.get("/", authGuard, controller.getAll);
router.get("/search", authGuard, controller.search);
router.get("/:id", authGuard, controller.getOne);
router.post("/", authGuard, controller.create);
router.put("/:id", authGuard, controller.update);
router.put("/:id/position", authGuard, controller.updatePosition);
router.delete("/:id", authGuard, controller.remove);

module.exports = router;
export {};