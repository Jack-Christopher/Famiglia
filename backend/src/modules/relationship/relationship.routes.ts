const express = require("express");
const controller = require("./relationship.controller");
const authGuard = require("../../shared/middlewares/authGuard");

const router = express.Router();
router.get("/", authGuard, controller.getAll);
router.get("/person/:personId", authGuard, controller.getByPerson);
router.get("/person/:personId/ancestors", authGuard, controller.getAncestors);
router.get("/person/:personId/descendants", authGuard, controller.getDescendants);
router.get("/person/:personId/siblings", authGuard, controller.getSiblings);
router.get("/:id", authGuard, controller.getOne);
router.post("/", authGuard, controller.create);
router.put("/:id", authGuard, controller.update);
router.delete("/:id", authGuard, controller.remove);

module.exports = router;
export {};