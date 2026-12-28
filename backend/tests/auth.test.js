const { describe, it, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");

const app = require("../dist/app");
const User = require("../dist/database/models/User");

const userId = "64c000000000000000000001";
const password = "Password123!";
const passwordHash = bcrypt.hashSync(password, 4);

let server;
let baseUrl;
let findOneUser = null;
let findByIdUser = null;
let createUserResult = null;
let updateOneCalls = [];
const original = {
  findOne: User.findOne,
  findById: User.findById,
  create: User.create,
  updateOne: User.updateOne,
};

function queryResult(value) {
  return {
    lean: () => Promise.resolve(value),
    select: () => queryResult(value),
    then: (onFulfilled, onRejected) => Promise.resolve(value).then(onFulfilled, onRejected),
    catch: (onRejected) => Promise.resolve(value).catch(onRejected),
    finally: (onFinally) => Promise.resolve(value).finally(onFinally),
  };
}

function makeUser(overrides = {}) {
  return {
    _id: userId,
    email: "maria@example.com",
    password: passwordHash,
    full_name: "María Vidal",
    role: "user",
    is_active: true,
    tokenVersion: 0,
    ...overrides,
  };
}

before(async () => {
  User.findOne = () => queryResult(findOneUser);
  User.findById = () => queryResult(findByIdUser);
  User.create = async (data) => {
    createUserResult = {
      _id: userId,
      role: "user",
      tokenVersion: 0,
      ...data,
    };
    return createUserResult;
  };
  User.updateOne = async (filter, update) => {
    updateOneCalls.push({ filter, update });
    return { acknowledged: true };
  };

  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  User.findOne = original.findOne;
  User.findById = original.findById;
  User.create = original.create;
  User.updateOne = original.updateOne;
  await new Promise((resolve) => server.close(resolve));
});

beforeEach(() => {
  findOneUser = null;
  findByIdUser = null;
  createUserResult = null;
  updateOneCalls = [];
});

async function post(path, body, headers = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  return {
    status: res.status,
    body: json,
    setCookie: res.headers.get("set-cookie") || "",
  };
}

function sessionTokenFrom(setCookie) {
  const match = /famiglia_session=([^;]+)/.exec(setCookie);
  return match ? decodeURIComponent(match[1]) : "";
}

describe("cookie session auth", () => {
  it("login sets an HttpOnly SameSite cookie and does not return the JWT in JSON", async () => {
    findOneUser = makeUser();
    const res = await post("/api/auth/login", {
      email: "  MARIA@example.com ",
      password,
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, "maria@example.com");
    assert.equal(res.body.data.token, undefined);
    assert.equal(res.body.data.user.token, undefined);
    assert.equal(res.body.data.user.password, undefined);
    assert.match(res.setCookie, /famiglia_session=[^;]+/);
    assert.match(res.setCookie, /HttpOnly/i);
    assert.match(res.setCookie, /SameSite=Lax/i);
    assert.match(res.setCookie, /Path=\//i);
    assert.match(res.setCookie, /Max-Age=86400/);
    assert.ok(sessionTokenFrom(res.setCookie));
  });

  it("register sets a session cookie and never returns token or password", async () => {
    const res = await post("/api/auth/register", {
      fullname: "Nuevo Usuario",
      email: "nuevo@example.com",
      password,
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.user.email, "nuevo@example.com");
    assert.equal(res.body.data.token, undefined);
    assert.match(res.setCookie, /famiglia_session=[^;]+/);
    assert.match(res.setCookie, /HttpOnly/i);
  });

  it("login returns the same generic error for unknown email, wrong password and inactive user", async () => {
    findOneUser = null;
    const unknown = await post("/api/auth/login", {
      email: "nobody@example.com",
      password,
    });

    findOneUser = makeUser();
    const wrong = await post("/api/auth/login", {
      email: "maria@example.com",
      password: "WrongPassword123!",
    });

    findOneUser = makeUser({ is_active: false });
    const inactive = await post("/api/auth/login", {
      email: "maria@example.com",
      password,
    });

    for (const res of [unknown, wrong, inactive]) {
      assert.equal(res.status, 401);
      assert.equal(res.body.code, "INVALID_CREDENTIALS");
      assert.equal(res.body.message, unknown.body.message);
      assert.equal(res.setCookie, "");
    }
  });

  it("profile reads the session cookie and returns the current user", async () => {
    findOneUser = makeUser();
    const login = await post("/api/auth/login", {
      email: "maria@example.com",
      password,
    });
    const token = sessionTokenFrom(login.setCookie);
    findByIdUser = makeUser();

    const res = await fetch(`${baseUrl}/api/auth/profile`, {
      headers: { Cookie: `famiglia_session=${encodeURIComponent(token)}` },
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.data.user.email, "maria@example.com");
    assert.equal(body.data.token, undefined);
  });

  it("rejects a session whose tokenVersion was revoked or whose user was deactivated", async () => {
    findOneUser = makeUser();
    const login = await post("/api/auth/login", {
      email: "maria@example.com",
      password,
    });
    const cookie = `famiglia_session=${encodeURIComponent(sessionTokenFrom(login.setCookie))}`;

    findByIdUser = makeUser({ tokenVersion: 1 });
    const revoked = await fetch(`${baseUrl}/api/auth/profile`, { headers: { Cookie: cookie } });
    assert.equal(revoked.status, 401);
    assert.equal((await revoked.json()).code, "INVALID_TOKEN");

    findByIdUser = makeUser({ is_active: false });
    const deactivated = await fetch(`${baseUrl}/api/auth/profile`, { headers: { Cookie: cookie } });
    assert.equal(deactivated.status, 401);
  });

  it("logout increments tokenVersion and clears the cookie", async () => {
    findOneUser = makeUser();
    const login = await post("/api/auth/login", {
      email: "maria@example.com",
      password,
    });
    const cookie = `famiglia_session=${encodeURIComponent(sessionTokenFrom(login.setCookie))}`;

    const res = await fetch(`${baseUrl}/api/auth/logout`, {
      method: "POST",
      headers: { Cookie: cookie },
    });
    const body = await res.json();
    const setCookie = res.headers.get("set-cookie") || "";

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(updateOneCalls.length, 1);
    assert.equal(updateOneCalls[0].update.$inc.tokenVersion, 1);
    assert.match(setCookie, /famiglia_session=;/);
    assert.match(setCookie, /Expires=Thu, 01 Jan 1970/i);
  });
});
