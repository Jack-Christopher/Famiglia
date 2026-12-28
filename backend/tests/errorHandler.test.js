const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const errorHandler = require("../dist/shared/middlewares/errorHandler");

function runHandler(error) {
  let status = 0;
  let body = null;
  const res = {
    status(code) {
      status = code;
      return this;
    },
    json(payload) {
      body = payload;
      return this;
    },
  };
  const originalError = console.error;
  console.error = () => {};
  try {
    errorHandler(error, {}, res, () => {});
  } finally {
    console.error = originalError;
  }
  return { status, body };
}

describe("errorHandler", () => {
  it("maps Mongoose CastError to 400 without leaking internals", () => {
    const err = new Error("Cast to ObjectId failed for value bad");
    err.name = "CastError";
    const { status, body } = runHandler(err);
    assert.equal(status, 400);
    assert.equal(body.code, "INVALID_ID");
    assert.equal(body.message, "Identificador inválido");
  });

  it("maps Mongoose ValidationError to 400", () => {
    const err = new Error("Field required");
    err.name = "ValidationError";
    const { status, body } = runHandler(err);
    assert.equal(status, 400);
    assert.equal(body.code, "VALIDATION_ERROR");
  });

  it("maps duplicate key errors to 409", () => {
    const err = new Error("E11000 duplicate key");
    err.code = 11000;
    const { status, body } = runHandler(err);
    assert.equal(status, 409);
    assert.equal(body.code, "CONFLICT");
  });

  it("maps malformed JSON and oversized bodies", () => {
    const parseError = new SyntaxError("Unexpected token");
    parseError.status = 400;
    parseError.type = "entity.parse.failed";
    assert.equal(runHandler(parseError).body.code, "INVALID_JSON");

    const tooLarge = new Error("request entity too large");
    tooLarge.type = "entity.too.large";
    tooLarge.status = 413;
    assert.equal(runHandler(tooLarge).status, 413);
    assert.equal(runHandler(tooLarge).body.code, "PAYLOAD_TOO_LARGE");
  });

  it("hides internal details on 500 errors", () => {
    const err = new Error("mongodb connection string secret leaked");
    const { status, body } = runHandler(err);
    assert.equal(status, 500);
    assert.equal(body.code, "INTERNAL_ERROR");
    assert.equal(body.message, "Internal server error");
    assert.equal(JSON.stringify(body).includes("secret"), false);
  });
});
