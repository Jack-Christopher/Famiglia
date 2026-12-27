const { ensureCollection } = require("../ensureCollection");

module.exports = {
  async up(db) {
    await ensureCollection(db, "suggestions", {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["tree_id", "type", "data", "suggested_by"],
          properties: {
            tree_id: { bsonType: "objectId" },
            person_id: { bsonType: "objectId" },
            relationship_id: { bsonType: "objectId" },
            type: { enum: ["create", "update", "delete"] },
            suggested_by: { bsonType: "objectId" },
            status: { enum: ["pending", "approved", "rejected"] },
            reviewed_by: { bsonType: "objectId" }
          }
        }
      },
      validationLevel: "strict",
      validationAction: "error"
    });
    await db.collection("suggestions").createIndex({ tree_id: 1, status: 1 });
    await db.collection("suggestions").createIndex({ suggested_by: 1 });
  },

  async down(db) {
    await db.collection("suggestions").drop();
  }
};
