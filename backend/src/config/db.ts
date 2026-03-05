const mongoose = require("mongoose");
const { dbUrl } = require("./env");

module.exports = async function connectDB() {
  try {
    await mongoose.connect(dbUrl);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    throw error;
  }
};
