const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config();

const isProduction = process.env.NODE_ENV === "production";

const DEV_JWT_SECRET = "dev_only_jwt_secret_do_not_use_in_production_32chars";
const DEV_CORS_ORIGINS = [
  "http://localhost:3000",
  "http://localhost:3002",
  "http://localhost:4173",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:3002",
  "http://127.0.0.1:4173",
];

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(
      `[env] Missing required environment variable ${name} (NODE_ENV=production)`
    );
  }
  return value.trim();
}

function parseCorsOrigins(raw: string | undefined, fallback: string[]): string[] {
  if (!raw || !raw.trim()) {
    return fallback;
  }
  return raw
    .split(",")
    .map((origin: string) => origin.trim())
    .filter(Boolean);
}

const dbUrl = isProduction
  ? requireEnv("MONGO_URI")
  : process.env.MONGO_URI || "mongodb://localhost:27017/famiglia";

const jwtSecret = isProduction
  ? requireEnv("JWT_SECRET")
  : process.env.JWT_SECRET || DEV_JWT_SECRET;

if (isProduction && jwtSecret.length < 32) {
  throw new Error(
    "[env] JWT_SECRET must be at least 32 characters in production"
  );
}

if (isProduction && jwtSecret === "default_secret") {
  throw new Error("[env] JWT_SECRET must not use the insecure default value");
}

const corsOrigins = parseCorsOrigins(
  process.env.CORS_ORIGINS,
  isProduction ? [] : DEV_CORS_ORIGINS
);

if (isProduction && corsOrigins.length === 0) {
  throw new Error(
    "[env] CORS_ORIGINS must list at least one allowed origin in production"
  );
}

const authCookieName = process.env.AUTH_COOKIE_NAME || "famiglia_session";
const cookieSecure =
  process.env.COOKIE_SECURE !== undefined
    ? process.env.COOKIE_SECURE === "true"
    : isProduction;
const sessionTtlSeconds = 24 * 60 * 60;

module.exports = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 4000,
  dbUrl,
  jwtSecret,
  corsOrigins,
  isProduction,
  authCookieName,
  cookieSecure,
  sessionTtlSeconds,
};
