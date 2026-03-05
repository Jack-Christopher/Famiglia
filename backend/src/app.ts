const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const authRoutes = require("./modules/auth/auth.routes");
const treeRoutes = require("./modules/tree/tree.routes");
const personRoutes = require("./modules/person/person.routes");
const relationshipRoutes = require("./modules/relationship/relationship.routes");
const treeMemberRoutes = require("./modules/treeMember/treeMember.routes");
const suggestionRoutes = require("./modules/suggestion/suggestion.routes");
const errorHandler = require("./shared/middlewares/errorHandler");

const expressApp = express();
expressApp.use(cors({
  origin: true,
  allowedHeaders: ["Content-Type", "Authorization"],
}));
expressApp.use(bodyParser.json());

expressApp.get("/health", (req: any, res: any) => {
  res.status(200).json({ status: "ok" });
});

const apiRouter = express.Router();
apiRouter.use("/auth", authRoutes);
apiRouter.use("/trees", treeRoutes);
apiRouter.use("/persons", personRoutes);
apiRouter.use("/relationships", relationshipRoutes);
apiRouter.use("/tree-members", treeMemberRoutes);
apiRouter.use("/suggestions", suggestionRoutes);

expressApp.use("/api", apiRouter);
expressApp.use(errorHandler);

module.exports = expressApp;
export { };