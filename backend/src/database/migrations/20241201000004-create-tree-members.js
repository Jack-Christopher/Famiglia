const { ensureCollection } = require("../ensureCollection");

module.exports = {
  async up(db) {
    await ensureCollection(db, "tree_members", {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["tree_id", "user_id", "role"],
          properties: {
            tree_id: { bsonType: "objectId" },
            user_id: { bsonType: "objectId" },
            role: { enum: ["owner", "admin", "editor", "viewer", "suggester"] },
            invited_by: { bsonType: "objectId" }
          }
        }
      },
      validationLevel: "strict",
      validationAction: "error"
    });
    await db.collection("tree_members").createIndex({ tree_id: 1, user_id: 1 }, { unique: true });
    await db.collection("tree_members").createIndex({ user_id: 1 });
  },

  async down(db) {
    await db.collection("tree_members").drop();
  }
};
