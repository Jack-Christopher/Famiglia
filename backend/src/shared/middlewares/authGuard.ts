const jwt = require("jsonwebtoken");
const User = require("../../database/models/User");
const { jwtSecret } = require("../../config/env");
const { getSessionToken, getBearerToken } = require("../utils/cookies");

function unauthorized(res: any, message = "Unauthorized", code = "UNAUTHORIZED") {
  return res.status(401).json({ success: false, message, code });
}

module.exports = async function authGuard(req: any, res: any, next: any) {
  const cookieToken = getSessionToken(req);
  const bearerToken = cookieToken ? undefined : getBearerToken(req);
  const token = cookieToken || bearerToken;

  if (!token) {
    return unauthorized(res);
  }

  let decoded: any;
  try {
    decoded = jwt.verify(token, jwtSecret);
  } catch {
    return unauthorized(res, "Invalid token", "INVALID_TOKEN");
  }

  if (!decoded || typeof decoded !== "object" || !decoded.id || typeof decoded.tv !== "number") {
    return unauthorized(res, "Invalid token", "INVALID_TOKEN");
  }

  try {
    const user = await User.findById(decoded.id).lean();
    if (
      !user ||
      !user.is_active ||
      (user.tokenVersion ?? 0) !== decoded.tv
    ) {
      return unauthorized(res, "Invalid token", "INVALID_TOKEN");
    }

    req.user = {
      id: String(user._id),
      role: user.role,
      fullname: user.full_name,
      email: user.email,
    };
    req.authMethod = cookieToken ? "cookie" : "bearer";
    return next();
  } catch (error: any) {
    if (error?.name === "CastError") {
      return unauthorized(res, "Invalid token", "INVALID_TOKEN");
    }
    return next(error);
  }
};
export {};
