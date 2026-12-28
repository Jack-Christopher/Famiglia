const express = require("express");
const { rateLimit } = require("express-rate-limit");
const ctrl = require("./auth.controller");
const authGuard = require("../../shared/middlewares/authGuard");
const validate = require("../../shared/middlewares/validate");
const schemas = require("../../shared/validation/schemas");

const router = express.Router();

const authAttemptLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Demasiados intentos. Inténtalo de nuevo más tarde.",
    code: "RATE_LIMIT",
  },
});

router.post("/login", authAttemptLimiter, validate(schemas.authLogin), ctrl.login);
router.post("/register", authAttemptLimiter, validate(schemas.authRegister), ctrl.register);
router.post("/logout", ctrl.logout);
router.get("/profile", authGuard, ctrl.getProfile);

module.exports = router;
export {};
