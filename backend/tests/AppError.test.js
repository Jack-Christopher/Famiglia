const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const AppError = require("../dist/shared/errors/AppError");

describe("AppError", () => {
  it("carries statusCode and code", () => {
    const err = new AppError(403, "Nope", "FORBIDDEN");
    assert.ok(err instanceof Error);
    assert.equal(err.statusCode, 403);
    assert.equal(err.code, "FORBIDDEN");
    assert.equal(err.message, "Nope");
  });
});
