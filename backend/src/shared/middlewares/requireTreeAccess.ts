const Tree = require("../../database/models/Tree");
const TreeMember = require("../../database/models/TreeMember");
const AppError = require("../errors/AppError");

function resolveTreeId(req: any): string | undefined {
  return (
    req.treeId ||
    req.params.tree_id ||
    req.body?.tree_id ||
    req.query?.tree_id ||
    // Only treat :id as tree id when route is under /trees
    (req.baseUrl?.includes("/trees") ? req.params.id : undefined)
  );
}

module.exports = async function requireTreeAccess(req: any, _res: any, next: any) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      throw new AppError(401, "Unauthorized", "UNAUTHORIZED");
    }

    const treeId = resolveTreeId(req);
    if (!treeId) {
      throw new AppError(400, "tree_id is required", "MISSING_TREE_ID");
    }

    const tree = await Tree.findById(treeId);
    if (!tree) {
      throw new AppError(404, "Tree not found", "TREE_NOT_FOUND");
    }

    if (tree.user_id.toString() === userId) {
      req.tree = tree;
      req.treeId = treeId;
      req.treeRole = "owner";
      return next();
    }

    const member = await TreeMember.findOne({ tree_id: treeId, user_id: userId });
    if (member) {
      req.tree = tree;
      req.treeId = treeId;
      req.treeRole = member.role;
      return next();
    }

    throw new AppError(403, "Access denied to this tree", "FORBIDDEN");
  } catch (error) {
    return next(error);
  }
};

module.exports.resolveTreeId = resolveTreeId;
export {};
