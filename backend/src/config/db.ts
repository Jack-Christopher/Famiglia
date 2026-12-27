const mongoose = require("mongoose");
const { dbUrl } = require("./env");

function redactMongoUri(uri: string): string {
  try {
    return uri.replace(/\/\/([^@/]+)@/, "//***@");
  } catch {
    return "[unparseable-uri]";
  }
}

module.exports = async function connectDB() {
  try {
    await mongoose.connect(dbUrl, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB connected (${redactMongoUri(dbUrl)})`);
  } catch (error) {
    console.error("MongoDB connection error:", error);
    throw error;
  }
};
