/**
 * Normalize stored user emails to trimmed lowercase and ensure every user has
 * a numeric tokenVersion. Matching is case-insensitive now, so legacy mixed-
 * case emails must be normalized to keep login working after the cookie-auth
 * migration. Duplicate normalized emails are skipped (and reported) rather
 * than failing the whole migration.
 */
module.exports = {
  async up(db) {
    const users = await db
      .collection("users")
      .find({}, { projection: { _id: 1, email: 1, tokenVersion: 1 } })
      .toArray();

    for (const user of users) {
      const updates = {};
      if (typeof user.email === "string") {
        const normalized = user.email.trim().toLowerCase();
        if (normalized !== user.email) updates.email = normalized;
      }
      if (typeof user.tokenVersion !== "number") updates.tokenVersion = 0;
      if (Object.keys(updates).length === 0) continue;

      try {
        await db.collection("users").updateOne({ _id: user._id }, { $set: updates });
      } catch (error) {
        if (error && error.code === 11000) {
          console.warn(
            `[migration] Skipping user ${user._id}: normalized email conflicts with an existing account`
          );
          continue;
        }
        throw error;
      }
    }
  },

  async down() {
    // Irreversible data normalization; no-op.
  }
};
