const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { escapeRegExp } = require("../dist/shared/utils/escapeRegExp");

describe("escapeRegExp", () => {
  it("escapes regex metacharacters", () => {
    assert.equal(escapeRegExp("a+b*c?"), "a\\+b\\*c\\?");
    assert.equal(escapeRegExp("(foo)"), "\\(foo\\)");
    assert.equal(new RegExp(escapeRegExp("a.+"), "i").test("a.+"), true);
    assert.equal(new RegExp(escapeRegExp("a.+"), "i").test("axx"), false);
  });
});
