const Tree = require("../../database/models/Tree");
const TreeMember = require("../../database/models/TreeMember");
const AppError = require("../errors/AppError");
const { resolveTreeId } = require("./requireTreeAccess");

const ROLE_HIERARCHY: Record<string, number> = {
  viewer: 1,
  suggester: 2,
  editor: 3,
  admin: 4,
  owner: 5,
};

module.exports = function requireTreeRole(minRole: string) {
  return async function (req: any, _res: any, next: any) {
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

      let userRole: string;
      let roleLevel: number;

      if (tree.user_id.toString() === userId) {
        userRole = "owner";
        roleLevel = ROLE_HIERARCHY.owner;
      } else {
        const member = await TreeMember.findOne({ tree_id: treeId, user_id: userId });
        if (!member) {
          throw new AppError(403, "Access denied to this tree", "FORBIDDEN");
        }
        userRole = member.role;
        roleLevel = ROLE_HIERARCHY[member.role] || 0;
      }

      const requiredLevel = ROLE_HIERARCHY[minRole] || 0;
      if (roleLevel < requiredLevel) {
        throw new AppError(
          403,
          `Requires ${minRole} role or higher. Current role: ${userRole}`,
          "INSUFFICIENT_PERMISSIONS"
        );
      }

      req.tree = tree;
      req.treeId = treeId;
      req.treeRole = userRole;
      return next();
    } catch (error) {
      return next(error);
    }
  };
};

module.exports.ROLE_HIERARCHY = ROLE_HIERARCHY;
export {};
