const jwt = require("jsonwebtoken");
const { jwtSecret } = require("../../config/env");

module.exports = function (req: any, res: any, next: any) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(401).json({ success: false, message: "Unauthorized", code: "UNAUTHORIZED" });
  }
  try {
    const decoded = jwt.verify(token, jwtSecret);
    req.user = decoded;
    next();
  } catch (e) {
    return res.status(401).json({ success: false, message: "Invalid token", code: "INVALID_TOKEN" });
  }
};
