const { ensureCollection } = require("../ensureCollection");

module.exports = {
  async up(db) {
    await ensureCollection(db, "events", {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["tree_id", "person_id", "type", "date"],
          properties: {
            tree_id: { bsonType: "objectId" },
            person_id: { bsonType: "objectId" },
            type: { enum: ["birth", "death", "marriage", "divorce", "custom"] },
            date: { bsonType: "date" },
            location: { bsonType: "string" },
            description: { bsonType: "string" }
          }
        }
      },
      validationLevel: "strict",
      validationAction: "error"
    });
    await db.collection("events").createIndex({ tree_id: 1, date: 1 });
    await db.collection("events").createIndex({ person_id: 1 });
  },

  async down(db) {
    await db.collection("events").drop();
  }
};
