const { corsOrigins } = require("../../config/env");

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function getOrigin(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    return new URL(value).origin;
  } catch {
    return undefined;
  }
}

/**
 * Defense-in-depth CSRF protection for cookie-authenticated state changes.
 * Browsers always send Origin (or Referer) on cross-site state-changing
 * requests. Requests without either header are non-browser clients (curl,
 * tests, server-to-server) and do not rely on ambient browser cookies.
 */
module.exports = function csrfProtection(req: any, res: any, next: any) {
  if (SAFE_METHODS.has(String(req.method).toUpperCase())) {
    return next();
  }

  const origin = req.headers.origin;
  if (typeof origin === "string") {
    if (origin === "null" || !corsOrigins.includes(origin)) {
      return res.status(403).json({
        success: false,
        message: "Origen no permitido",
        code: "CSRF_FORBIDDEN",
      });
    }
    return next();
  }

  const referer = req.headers.referer;
  if (typeof referer === "string" && referer) {
    const refererOrigin = getOrigin(referer);
    if (!refererOrigin || !corsOrigins.includes(refererOrigin)) {
      return res.status(403).json({
        success: false,
        message: "Origen no permitido",
        code: "CSRF_FORBIDDEN",
      });
    }
  }

  return next();
};
export {};
