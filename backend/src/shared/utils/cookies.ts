const { authCookieName, cookieSecure, sessionTtlSeconds } = require("../../config/env");

const SESSION_COOKIE_MAX_AGE_MS = sessionTtlSeconds * 1000;

function getCookie(req: any, name: string): string | undefined {
  const header = req?.headers?.cookie;
  if (typeof header !== "string" || !header) return undefined;
  const parts = header.split(";");
  for (const part of parts) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;
    const key = part.slice(0, separator).trim();
    if (key !== name) continue;
    const rawValue = part.slice(separator + 1).trim();
    try {
      return decodeURIComponent(rawValue);
    } catch {
      return rawValue;
    }
  }
  return undefined;
}

function getSessionToken(req: any): string | undefined {
  return getCookie(req, authCookieName);
}

function getBearerToken(req: any): string | undefined {
  const header = req?.headers?.authorization;
  if (typeof header !== "string") return undefined;
  const [scheme, ...rest] = header.split(" ");
  if (!scheme || scheme.toLowerCase() !== "bearer" || rest.length === 0) return undefined;
  const token = rest.join(" ").trim();
  return token || undefined;
}

function setSessionCookie(res: any, token: string) {
  res.cookie(authCookieName, token, {
    httpOnly: true,
    secure: cookieSecure,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_COOKIE_MAX_AGE_MS,
  });
}

function clearSessionCookie(res: any) {
  res.clearCookie(authCookieName, {
    httpOnly: true,
    secure: cookieSecure,
    sameSite: "lax",
    path: "/",
  });
}

module.exports = {
  getCookie,
  getSessionToken,
  getBearerToken,
  setSessionCookie,
  clearSessionCookie,
  SESSION_COOKIE_MAX_AGE_MS,
};
export {};
