const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

const app = require("../dist/app");
const { jwtSecret } = require("../dist/config/env");
const Tree = require("../dist/database/models/Tree");
const TreeMember = require("../dist/database/models/TreeMember");
const Person = require("../dist/database/models/Person");
const Relationship = require("../dist/database/models/Relationship");
const Suggestion = require("../dist/database/models/Suggestion");
const User = require("../dist/database/models/User");

const treeId = "64b000000000000000000001";
const ownerId = "64b000000000000000000002";
const viewerId = "64b000000000000000000003";
const editorId = "64b000000000000000000004";
const suggesterId = "64b000000000000000000005";
const personId = "64b000000000000000000006";
const parentId = "64b000000000000000000007";
const suggestionId = "64b000000000000000000008";

function tokenFor(id) {
  return jwt.sign({ id, role: "user", tv: 0 }, jwtSecret, { expiresIn: "1h" });
}

const original = {
  treeFindById: Tree.findById,
  memberFindOne: TreeMember.findOne,
  personFindById: Person.findById,
  personFind: Person.find,
  personCreate: Person.create,
  relationshipFind: Relationship.find,
  relationshipFindByTreeAndPerson: null,
  suggestionCreate: Suggestion.create,
  userFindById: User.findById,
};

let server;
let baseUrl;
let personCreateCalls = 0;
let suggestionCreateCalls = 0;

/** Minimal Mongoose query stub: awaitable directly or via .lean(). */
function queryResult(value) {
  return {
    lean: () => Promise.resolve(value),
    then: (onFulfilled, onRejected) => Promise.resolve(value).then(onFulfilled, onRejected),
    catch: (onRejected) => Promise.resolve(value).catch(onRejected),
    finally: (onFinally) => Promise.resolve(value).finally(onFinally),
  };
}

before(async () => {
  const tree = {
    _id: treeId,
    user_id: { toString: () => ownerId },
    name: "Familia Test",
    settings: {},
  };
  const treeRoles = {
    [viewerId]: "viewer",
    [editorId]: "editor",
    [suggesterId]: "suggester",
    [ownerId]: "owner",
  };
  const persons = {
    [personId]: { _id: personId, tree_id: treeId, first_name: "Hijo" },
    [parentId]: { _id: parentId, tree_id: treeId, first_name: "Padre" },
  };

  const users = new Map(
    [ownerId, viewerId, editorId, suggesterId, "64b0000000000000000000ff"].map((id) => [
      id,
      {
        _id: id,
        email: `${id}@example.com`,
        full_name: `User ${id}`,
        role: "user",
        is_active: true,
        tokenVersion: 0,
      },
    ])
  );
  User.findById = (id) => queryResult(users.get(String(id)) || null);

  Tree.findById = (id) => queryResult(String(id) === treeId ? tree : null);
  Tree.findByIdAndUpdate = (_id, update) => {
    const positions = update?.["settings.node_positions"];
    return queryResult({
      ...tree,
      settings: { ...tree.settings, ...(positions ? { node_positions: positions } : {}) },
    });
  };
  TreeMember.findOne = (filter) => {
    const role = treeRoles[String(filter.user_id)];
    if (!role) return queryResult(null);
    return queryResult({ tree_id: treeId, user_id: filter.user_id, role });
  };
  Person.findById = (id) => queryResult(persons[String(id)] || null);
  Person.find = (filter) => {
    const ids = filter?._id?.$in || [];
    return queryResult(ids.map((id) => persons[String(id)]).filter(Boolean));
  };
  Person.create = async (data) => {
    personCreateCalls += 1;
    return { ...data, _id: "64b000000000000000000099" };
  };
  Relationship.find = (filter) => {
    const person = filter?.$or?.[0]?.from_person_id;
    if (person === personId) {
      return queryResult([
        {
          _id: "64b000000000000000000010",
          tree_id: treeId,
          type: "parent",
          from_person_id: parentId,
          to_person_id: personId,
        },
      ]);
    }
    return queryResult([]);
  };
  Suggestion.create = async (data) => {
    suggestionCreateCalls += 1;
    return { ...data, _id: suggestionId };
  };

  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  Tree.findById = original.treeFindById;
  TreeMember.findOne = original.memberFindOne;
  Person.findById = original.personFindById;
  Person.find = original.personFind;
  Person.create = original.personCreate;
  Relationship.find = original.relationshipFind;
  Suggestion.create = original.suggestionCreate;
  User.findById = original.userFindById;
  await new Promise((resolve) => server.close(resolve));
});

async function request(path, { method = "GET", userId, body, origin } = {}) {
  const headers = {};
  if (userId) headers.Authorization = `Bearer ${tokenFor(userId)}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (origin) headers.Origin = origin;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  return { status: res.status, body: json };
}

describe("RBAC and route smoke tests", () => {
  it("returns tree with my_role for a viewer", async () => {
    const res = await request(`/api/trees/${treeId}`, { userId: viewerId });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.my_role, "viewer");
  });

  it("viewer cannot create a person (403) and Person.create is not called", async () => {
    const before = personCreateCalls;
    const res = await request("/api/persons", {
      method: "POST",
      userId: viewerId,
      body: { tree_id: treeId, first_name: "Bloqueada" },
    });
    assert.equal(res.status, 403);
    assert.equal(res.body.code, "INSUFFICIENT_PERMISSIONS");
    assert.equal(personCreateCalls, before);
  });

  it("suggester cannot create a person (403)", async () => {
    const res = await request("/api/persons", {
      method: "POST",
      userId: suggesterId,
      body: { tree_id: treeId, first_name: "Sugerida" },
    });
    assert.equal(res.status, 403);
  });

  it("editor can create a person", async () => {
    const before = personCreateCalls;
    const res = await request("/api/persons", {
      method: "POST",
      userId: editorId,
      body: { tree_id: treeId, first_name: "Nueva" },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.first_name, "Nueva");
    assert.equal(personCreateCalls, before + 1);
  });

  it("rejects invalid person payloads with 400 VALIDATION_ERROR", async () => {
    const res = await request("/api/persons", {
      method: "POST",
      userId: editorId,
      body: { tree_id: treeId },
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.code, "VALIDATION_ERROR");
  });

  it("viewer can read ancestors with tree_id query", async () => {
    const res = await request(`/api/relationships/person/${personId}/ancestors?tree_id=${treeId}`, {
      userId: viewerId,
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.length, 1);
    assert.equal(res.body.data[0]._id, parentId);
  });

  it("ancestors require tree_id query", async () => {
    const res = await request(`/api/relationships/person/${personId}/ancestors`, {
      userId: viewerId,
    });
    assert.equal(res.status, 400);
  });

  it("non-member cannot read ancestors (403)", async () => {
    const outsider = "64b0000000000000000000ff";
    const res = await request(`/api/relationships/person/${personId}/ancestors?tree_id=${treeId}`, {
      userId: outsider,
    });
    assert.equal(res.status, 403);
  });

  it("viewer can read people but cannot update people", async () => {
    const list = await request(`/api/persons?tree_id=${treeId}`, { userId: viewerId });
    assert.equal(list.status, 200);
    const update = await request(`/api/persons/${personId}`, {
      method: "PUT",
      userId: viewerId,
      body: { first_name: "Cambiada" },
    });
    assert.equal(update.status, 403);
  });

  it("suggester can create a suggestion, viewer cannot", async () => {
    const before = suggestionCreateCalls;
    const viewerRes = await request("/api/suggestions", {
      method: "POST",
      userId: viewerId,
      body: {
        tree_id: treeId,
        type: "create",
        entity: "person",
        data: { first_name: "Sugerida" },
      },
    });
    assert.equal(viewerRes.status, 403);

    const res = await request("/api/suggestions", {
      method: "POST",
      userId: suggesterId,
      body: {
        tree_id: treeId,
        type: "create",
        entity: "person",
        data: { first_name: "Sugerida" },
      },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.entity, "person");
    assert.equal(res.body.data.data.entity, undefined);
    assert.equal(suggestionCreateCalls, before + 1);
  });

  it("editor can save layout; viewer cannot; body is validated", async () => {
    const body = { positions: { [personId]: { x: 10, y: 20 } } };
    const editorRes = await request(`/api/trees/${treeId}/layout`, {
      method: "PUT",
      userId: editorId,
      body,
    });
    assert.equal(editorRes.status, 200);

    const viewerRes = await request(`/api/trees/${treeId}/layout`, {
      method: "PUT",
      userId: viewerId,
      body,
    });
    assert.equal(viewerRes.status, 403);

    const invalid = await request(`/api/trees/${treeId}/layout`, {
      method: "PUT",
      userId: editorId,
      body: { [personId]: { x: 1, y: 2 } },
    });
    assert.equal(invalid.status, 400);
  });

  it("rejects state-changing requests from disallowed origins", async () => {
    const res = await request(`/api/trees/${treeId}/layout`, {
      method: "PUT",
      userId: editorId,
      origin: "https://evil.example",
      body: { positions: { [personId]: { x: 10, y: 20 } } },
    });
    assert.equal(res.status, 403);
    assert.equal(res.body.code, "CSRF_FORBIDDEN");
  });

  it("only owner can update/delete tree; editor can import", async () => {
    const editorUpdate = await request(`/api/trees/${treeId}`, {
      method: "PUT",
      userId: editorId,
      body: { name: "Otro" },
    });
    assert.equal(editorUpdate.status, 403);

    const invalidImport = await request(`/api/trees/${treeId}/import`, {
      method: "POST",
      userId: editorId,
      body: { format: "bad" },
    });
    assert.equal(invalidImport.status, 400);

    const viewerImport = await request(`/api/trees/${treeId}/import`, {
      method: "POST",
      userId: viewerId,
      body: {
        format: "famiglia-tree",
        version: 1,
        persons: [],
        relationships: [],
        node_positions: {},
      },
    });
    assert.equal(viewerImport.status, 403);
  });
});
