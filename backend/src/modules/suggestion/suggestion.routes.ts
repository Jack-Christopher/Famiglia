const express = require("express");
const controller = require("./suggestion.controller");
const authGuard = require("../../shared/middlewares/authGuard");

const router = express.Router();
router.get("/", authGuard, controller.getAll);
router.get("/:id", authGuard, controller.getOne);
router.post("/", authGuard, controller.create);
router.post("/:id/approve", authGuard, controller.approve);
router.post("/:id/reject", authGuard, controller.reject);
router.delete("/:id", authGuard, controller.remove);

module.exports = router;
export {};