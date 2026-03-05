const Tree = require("../../database/models/Tree");
const TreeMember = require("../../database/models/TreeMember");

const ROLE_HIERARCHY: Record<string, number> = {
  'viewer': 1,
  'suggester': 2,
  'editor': 3,
  'admin': 4,
  'owner': 5
};

module.exports = function requireTreeRole(minRole: string) {
  return async function (req: any, res: any, next: any) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ success: false, message: "Unauthorized", code: "UNAUTHORIZED" });
      }

      const treeId = req.params.tree_id || req.params.id || req.body.tree_id || req.query.tree_id;
      if (!treeId) {
        return res.status(400).json({ success: false, message: "tree_id is required", code: "MISSING_TREE_ID" });
      }

      const tree = await Tree.findById(treeId);
      if (!tree) {
        return res.status(404).json({ success: false, message: "Tree not found", code: "TREE_NOT_FOUND" });
      }

      let userRole: string;
      let roleLevel: number;

      // Check if user is owner
      if (tree.user_id.toString() === userId) {
        userRole = 'owner';
        roleLevel = ROLE_HIERARCHY['owner'];
      } else {
        // Check if user is member
        const member = await TreeMember.findOne({ tree_id: treeId, user_id: userId });
        if (!member) {
          return res.status(403).json({ success: false, message: "Access denied to this tree", code: "FORBIDDEN" });
        }
        userRole = member.role;
        roleLevel = ROLE_HIERARCHY[member.role] || 0;
      }

      const requiredLevel = ROLE_HIERARCHY[minRole] || 0;
      if (roleLevel < requiredLevel) {
        return res.status(403).json({
          success: false,
          message: `Requires ${minRole} role or higher. Current role: ${userRole}`,
          code: "INSUFFICIENT_PERMISSIONS"
        });
      }

      req.tree = tree;
      req.treeRole = userRole;
      return next();
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message || "Internal server error", code: "INTERNAL_ERROR" });
    }
  };
};
