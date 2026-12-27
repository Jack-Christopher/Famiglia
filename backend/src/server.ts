const app = require("./app");
const { port, nodeEnv } = require("./config/env");
const connectDB = require("./config/db");
const mongoose = require("mongoose");

const host = process.env.HOST || "0.0.0.0";
let server: any;

async function shutdown(signal: string) {
  console.log(`Received ${signal}, shutting down gracefully...`);
  const forceExit = setTimeout(() => {
    console.error("Forced shutdown after timeout");
    process.exit(1);
  }, 9000);
  forceExit.unref();

  try {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server.close((err: Error | undefined) => (err ? reject(err) : resolve()));
      });
    }
    await mongoose.connection.close();
    console.log("HTTP server and MongoDB connection closed");
    process.exit(0);
  } catch (error) {
    console.error("Error during shutdown:", error);
    process.exit(1);
  }
}

async function startServer() {
  try {
    await connectDB();
    server = app.listen(port, host, () => {
      console.log(`Server running on http://${host}:${port} (${nodeEnv})`);
    });

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
