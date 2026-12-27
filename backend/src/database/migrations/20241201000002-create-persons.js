const { ensureCollection } = require("../ensureCollection");

module.exports = {
  async up(db) {
    await ensureCollection(db, "persons", {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["tree_id", "first_name"],
          properties: {
            tree_id: { bsonType: "objectId" },
            first_name: { bsonType: "string" },
            last_name: { bsonType: "string" },
            birth_date: { bsonType: "date" },
            death_date: { bsonType: "date" },
            gender: { enum: ["male", "female", "other", "unknown"] },
            photos: { bsonType: "array" },
            notes: { bsonType: "string" },
            position: {
              bsonType: "object",
              properties: {
                x: { bsonType: "number" },
                y: { bsonType: "number" }
              }
            }
          }
        }
      },
      validationLevel: "strict",
      validationAction: "error"
    });
    await db.collection("persons").createIndex({ tree_id: 1 });
    await db.collection("persons").createIndex({ tree_id: 1, first_name: 1, last_name: 1 });
  },

  async down(db) {
    await db.collection("persons").drop();
  }
};
