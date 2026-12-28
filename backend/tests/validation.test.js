const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const schemas = require("../dist/shared/validation/schemas");

const treeId = "64b000000000000000000001";
const personId = "64b000000000000000000002";
const otherPersonId = "64b000000000000000000003";

describe("validation schemas", () => {
  it("accepts a valid person payload and strips unknown fields", () => {
    const { error, value } = schemas.personCreate.validate(
      {
        tree_id: treeId,
        first_name: "Ana",
        last_name: "García",
        birth_date: "1990-05-01T00:00:00.000Z",
        unexpected: "ignored",
      },
      { stripUnknown: true }
    );
    assert.equal(error, undefined);
    assert.equal(value.first_name, "Ana");
    assert.equal(value.unexpected, undefined);
  });

  it("rejects invalid person payloads", () => {
    const missingName = schemas.personCreate.validate({ tree_id: treeId });
    assert.ok(missingName.error);
    const badTree = schemas.personCreate.validate({ tree_id: "nope", first_name: "Ana" });
    assert.ok(badTree.error);
    const badGender = schemas.personUpdate.validate({ gender: "alien" });
    assert.ok(badGender.error);
  });

  it("rejects incoherent relationship types and unknown fields", () => {
    const badType = schemas.relationshipCreate.validate({
      tree_id: treeId,
      type: "enemy",
      from_person_id: personId,
      to_person_id: otherPersonId,
    });
    assert.ok(badType.error);
    const ok = schemas.relationshipCreate.validate({
      tree_id: treeId,
      type: "parent",
      from_person_id: personId,
      to_person_id: otherPersonId,
      metadata: { notes: "ok", ignored: true },
    });
    assert.equal(ok.error, undefined);
    assert.equal(ok.value.metadata.notes, "ok");
  });

  it("validates tree layout body shape", () => {
    const ok = schemas.treeLayout.validate({
      positions: { [personId]: { x: 1, y: 2 } },
    });
    assert.equal(ok.error, undefined);
    const rawMap = schemas.treeLayout.validate({
      [personId]: { x: 1, y: 2 },
    });
    assert.ok(rawMap.error);
    const badPosition = schemas.treeLayout.validate({
      positions: { [personId]: { x: "left", y: 2 } },
    });
    assert.ok(badPosition.error);
  });

  it("validates suggestion payloads and entity", () => {
    const ok = schemas.suggestionCreate.validate({
      tree_id: treeId,
      type: "create",
      entity: "person",
      data: { first_name: "Luis" },
    });
    assert.equal(ok.error, undefined);
    const badEntity = schemas.suggestionCreate.validate({
      tree_id: treeId,
      type: "create",
      entity: "tree",
      data: {},
    });
    assert.ok(badEntity.error);
  });

  it("validates tree import envelope and entries", () => {
    const payload = {
      format: "famiglia-tree",
      version: 1,
      exported_at: "2026-01-01T00:00:00.000Z",
      persons: [
        { _id: "old-1", first_name: "Ana" },
        { _id: "old-2", first_name: "Luis" },
      ],
      relationships: [
        { type: "parent", from_person_id: "old-1", to_person_id: "old-2" },
      ],
      node_positions: { "old-1": { x: 10, y: 20 } },
    };
    const ok = schemas.treeImport.validate(payload);
    assert.equal(ok.error, undefined);

    const badFormat = schemas.treeImport.validate({ ...payload, format: "other" });
    assert.ok(badFormat.error);
    const badVersion = schemas.treeImport.validate({ ...payload, version: 2 });
    assert.ok(badVersion.error);
    const badRel = schemas.treeImport.validate({
      ...payload,
      relationships: [{ type: "enemy", from_person_id: "old-1", to_person_id: "old-2" }],
    });
    assert.ok(badRel.error);
  });
});
