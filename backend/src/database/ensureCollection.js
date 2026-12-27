/**
 * Create collection with validator if missing.
 * If it already exists, skip create/collMod (Atlas app users often lack collMod/dbAdmin)
 * and let the migration continue with index creation only.
 */
async function ensureCollection(db, name, options = {}) {
  const existing = await db.listCollections({ name }, { nameOnly: true }).toArray();
  if (existing.length === 0) {
    await db.createCollection(name, options);
    return { created: true };
  }
  return { created: false };
}

module.exports = { ensureCollection };
