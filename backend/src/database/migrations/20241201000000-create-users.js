const { ensureCollection } = require("../ensureCollection");

module.exports = {
  async up(db) {
    await ensureCollection(db, "users", {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["email", "password"],
          properties: {
            email: { bsonType: "string" },
            password: { bsonType: "string" },
            full_name: { bsonType: "string" },
            role: { enum: ["admin", "user"] },
            is_active: { bsonType: "bool" }
          }
        }
      },
      validationLevel: "strict",
      validationAction: "error"
    });
    await db.collection("users").createIndex({ email: 1 }, { unique: true });
  },

  async down(db) {
    await db.collection("users").drop();
  }
};
