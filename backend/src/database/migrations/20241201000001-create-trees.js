const { ensureCollection } = require("../ensureCollection");

module.exports = {
  async up(db) {
    await ensureCollection(db, "trees", {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["user_id", "name"],
          properties: {
            user_id: { bsonType: "objectId" },
            name: { bsonType: "string" },
            description: { bsonType: "string" },
            is_public: { bsonType: "bool" },
            settings: {
              bsonType: "object",
              properties: {
                layout: { enum: ["hierarchical", "radial", "custom"] }
              }
            }
          }
        }
      },
      validationLevel: "strict",
      validationAction: "error"
    });
    await db.collection("trees").createIndex({ user_id: 1 });
  },

  async down(db) {
    await db.collection("trees").drop();
  }
};
