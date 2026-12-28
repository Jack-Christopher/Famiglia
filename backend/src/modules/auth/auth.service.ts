const User = require("../../database/models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { jwtSecret, sessionTtlSeconds } = require("../../config/env");

// Used to equalize timing when the email does not exist and avoid account enumeration.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync("famiglia-dummy-password-not-valid", 10);
const INVALID_CREDENTIALS = {
  ok: false,
  code: "INVALID_CREDENTIALS",
  message: "Correo o contraseña incorrectos.",
  status: 401,
};
const REGISTRATION_FAILED = {
  ok: false,
  code: "REGISTRATION_FAILED",
  message: "No se pudo completar el registro. Si ya tienes cuenta, inicia sesión.",
  status: 400,
};

function normalizeEmail(email: string): string {
  return String(email || "").trim().toLowerCase();
}

function signSession(user: any): string {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      tv: user.tokenVersion ?? 0,
    },
    jwtSecret,
    { expiresIn: sessionTtlSeconds }
  );
}

function publicUser(user: any) {
  return {
    id: user._id.toString(),
    role: user.role,
    fullname: user.full_name,
    email: user.email,
  };
}

module.exports = {
  async login({ email, password }: { email: string; password: string }) {
    const normalizedEmail = normalizeEmail(email);
    const user = await User.findOne({ email: normalizedEmail }).select("+password");

    if (!user) {
      await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
      return INVALID_CREDENTIALS;
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid || !user.is_active) {
      return INVALID_CREDENTIALS;
    }

    const token = signSession(user);
    return {
      ok: true,
      data: publicUser(user),
      token,
    };
  },

  async register({ fullname, email, password }: { fullname: string; email: string; password: string }) {
    const normalizedEmail = normalizeEmail(email);
    if (await User.findOne({ email: normalizedEmail })) {
      return REGISTRATION_FAILED;
    }

    const hashed = await bcrypt.hash(password, 10);
    let user;
    try {
      user = await User.create({
        full_name: fullname.trim(),
        email: normalizedEmail,
        password: hashed,
        role: "user",
      });
    } catch (error: any) {
      // Unique index race or duplicate email should not reveal details.
      if (error?.code === 11000) {
        return REGISTRATION_FAILED;
      }
      throw error;
    }

    const token = signSession(user);
    return {
      ok: true,
      data: publicUser(user),
      token,
    };
  },

  async profile(userId: string) {
    const user = await User.findById(userId);
    if (!user || !user.is_active) {
      return { ok: false, code: "UNAUTHORIZED", status: 401 };
    }
    return {
      ok: true,
      data: publicUser(user),
    };
  },

  async logout(token?: string) {
    if (!token) return;
    try {
      const decoded = jwt.verify(token, jwtSecret);
      if (decoded && typeof decoded === "object" && (decoded as any).id) {
        await User.updateOne({ _id: (decoded as any).id }, { $inc: { tokenVersion: 1 } });
      }
    } catch {
      // Expired or invalid tokens still result in the client cookie being cleared.
    }
  },
};
export {};
