const service = require("./auth.service");
const { ok, fail } = require("../../shared/utils/response");
const {
  getSessionToken,
  getBearerToken,
  setSessionCookie,
  clearSessionCookie,
} = require("../../shared/utils/cookies");

async function login(req: any, res: any) {
  const result = await service.login(req.body);
  if (!result.ok) {
    return fail(res, result.message || result.code, result.code, result.status);
  }
  setSessionCookie(res, result.token);
  return ok(res, { user: result.data });
}

async function register(req: any, res: any) {
  const result = await service.register(req.body);
  if (!result.ok) {
    return fail(res, result.message || result.code, result.code, result.status);
  }
  setSessionCookie(res, result.token);
  return ok(res, { user: result.data });
}

async function getProfile(req: any, res: any) {
  const result = await service.profile(req.user?.id);
  if (!result.ok) {
    return fail(res, result.message || result.code, result.code, result.status);
  }
  return ok(res, { user: result.data });
}

async function logout(req: any, res: any) {
  const token = getSessionToken(req) || getBearerToken(req);
  await service.logout(token);
  clearSessionCookie(res);
  return ok(res, { message: "Sesión cerrada" });
}

module.exports = { login, register, getProfile, logout };
export {};
