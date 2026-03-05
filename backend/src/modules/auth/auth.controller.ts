const service = require("./auth.service");
const { ok, fail } = require("../../shared/utils/response");

async function login(req: any, res: any) {
  const result = await service.login(req.body);
  if (!result.ok) {
    return fail(res, result.code, result.code, result.status);
  }
  return ok(res, { user: result.data, token: result.data.token });
}

async function register(req: any, res: any) {
  const result = await service.register(req.body);
  if (!result.ok) {
    return fail(res, result.code, result.code, result.status);
  }
  return ok(res, { user: result.data, token: result.data.token });
}

async function getProfile(req: any, res: any) {
  const result = await service.profile(req.user?.id);
  if (!result.ok) {
    return fail(res, result.code, result.code, result.status);
  }
  return ok(res, {
    user: result.data,
    token: req.headers.authorization?.split(" ")[1]
  });
}

module.exports = { login, register, getProfile };
