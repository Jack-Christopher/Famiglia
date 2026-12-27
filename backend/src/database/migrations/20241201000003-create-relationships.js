const { ensureCollection } = require("../ensureCollection");

module.exports = {
  async up(db) {
    await ensureCollection(db, "relationships", {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["tree_id", "type", "from_person_id", "to_person_id"],
          properties: {
            tree_id: { bsonType: "objectId" },
            type: {
              enum: [
                "parent", "child",
                "spouse",
                "sibling",
                "adopted_parent", "adopted_child",
                "step_parent", "step_child",
                "guardian", "ward"
              ]
            },
            from_person_id: { bsonType: "objectId" },
            to_person_id: { bsonType: "objectId" },
            is_verified: { bsonType: "bool" }
          }
        }
      },
      validationLevel: "strict",
      validationAction: "error"
    });
    await db.collection("relationships").createIndex({ tree_id: 1 });
    await db.collection("relationships").createIndex({ from_person_id: 1 });
    await db.collection("relationships").createIndex({ to_person_id: 1 });
    await db.collection("relationships").createIndex({ tree_id: 1, from_person_id: 1, to_person_id: 1 });
  },

  async down(db) {
    await db.collection("relationships").drop();
  }
};
