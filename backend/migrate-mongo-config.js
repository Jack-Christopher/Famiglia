const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, ".env") });
dotenv.config();

const mongoUri = process.env.MONGO_URI;
if (!mongoUri || !mongoUri.trim()) {
  throw new Error(
    "MONGO_URI is required for migrate-mongo. Set it in the environment or backend/.env"
  );
}

/**
 * Extract database name from mongodb:// or mongodb+srv:// URI path.
 * Example: mongodb+srv://user:pass@host/famiglia?retryWrites=true → famiglia
 */
function extractDatabaseName(uri) {
  const withoutQuery = uri.split("?")[0];
  const match = withoutQuery.match(/\/\/[^/]+\/([^/]+)$/);
  const dbName = match && match[1] ? decodeURIComponent(match[1]) : "";
  if (!dbName) {
    throw new Error(
      "MONGO_URI debe incluir el nombre de la base de datos (ej. ...mongodb.net/famiglia?...)"
    );
  }
  return dbName;
}

const databaseName = extractDatabaseName(mongoUri.trim());

module.exports = {
  mongodb: {
    url: mongoUri.trim(),
    databaseName,
  },
  migrationsDir: path.resolve(__dirname, "src/database/migrations"),
  changelogCollectionName: "changelog",
  migrationFileExtension: ".js",
  moduleSystem: "commonjs",
};
