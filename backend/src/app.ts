const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const { corsOrigins } = require("./config/env");
const authRoutes = require("./modules/auth/auth.routes");
const treeRoutes = require("./modules/tree/tree.routes");
const personRoutes = require("./modules/person/person.routes");
const relationshipRoutes = require("./modules/relationship/relationship.routes");
const treeMemberRoutes = require("./modules/treeMember/treeMember.routes");
const suggestionRoutes = require("./modules/suggestion/suggestion.routes");
const errorHandler = require("./shared/middlewares/errorHandler");
const csrfProtection = require("./shared/middlewares/csrfProtection");

const expressApp = express();
expressApp.disable("x-powered-by");
expressApp.set("trust proxy", 1);
expressApp.use(helmet());

expressApp.use(
  cors({
    origin(origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) {
      // No Origin: curl, server-to-server, Firebase Hosting rewrite → allow
      if (!origin) {
        return callback(null, true);
      }
      if (corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);
expressApp.use(express.json({ limit: "2mb" }));

function healthHandler(_req: any, res: any) {
  res.status(200).json({ status: "ok" });
}

expressApp.get("/health", healthHandler);

const apiRouter = express.Router();
apiRouter.use(csrfProtection);
apiRouter.get("/health", healthHandler);
apiRouter.use("/auth", authRoutes);
apiRouter.use("/trees", treeRoutes);
apiRouter.use("/persons", personRoutes);
apiRouter.use("/relationships", relationshipRoutes);
apiRouter.use("/tree-members", treeMemberRoutes);
apiRouter.use("/suggestions", suggestionRoutes);

expressApp.use("/api", apiRouter);
expressApp.use(errorHandler);

module.exports = expressApp;
export {};
