const User = require("../../database/models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { jwtSecret } = require("../../config/env");

module.exports = {
  async login({ email, password }: { email: string; password: string }) {
    const user = await User.findOne({ email });
    if (!user) {
      return { ok: false, code: "EMAIL_NOT_FOUND", status: 404 };
    }
    if (!user.is_active) {
      return { ok: false, code: "USER_INACTIVE", status: 403 };
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return { ok: false, code: "INVALID_PASSWORD", status: 401 };
    }
    const token = jwt.sign(
      { id: user._id.toString(), role: user.role },
      jwtSecret,
      { expiresIn: "1d" }
    );
    return {
      ok: true,
      data: {
        id: user._id.toString(),
        role: user.role,
        fullname: user.full_name,
        email: user.email,
        token
      }
    };
  },

  async register({ fullname, email, password }: { fullname: string; email: string; password: string }) {
    if (await User.findOne({ email })) {
      return { ok: false, code: "EMAIL_ALREADY_EXISTS", status: 400 };
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      full_name: fullname,
      email,
      password: hashed,
      role: 'user'
    });
    const token = jwt.sign(
      { id: user._id.toString(), role: user.role },
      jwtSecret,
      { expiresIn: "1d" }
    );
    return {
      ok: true,
      data: {
        id: user._id.toString(),
        email: user.email,
        fullname: user.full_name,
        role: user.role,
        token
      }
    };
  },

  async profile(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      return { ok: false, code: "UNAUTHORIZED", status: 401 };
    }
    return {
      ok: true,
      data: {
        id: user._id.toString(),
        role: user.role,
        fullname: user.full_name,
        email: user.email
      }
    };
  }
};
