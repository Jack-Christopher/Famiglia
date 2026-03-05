const express = require("express");
const ctrl = require("./auth.controller");
const authGuard = require("../../shared/middlewares/authGuard");

const router = express.Router();
router.post("/login", ctrl.login);
router.post("/register", ctrl.register);
router.get("/profile", authGuard, ctrl.getProfile);

module.exports = router;
export {};