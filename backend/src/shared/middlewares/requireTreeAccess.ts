const Tree = require("../../database/models/Tree");
const TreeMember = require("../../database/models/TreeMember");

module.exports = async function requireTreeAccess(req: any, res: any, next: any) {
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

    // Check if user is owner
    if (tree.user_id.toString() === userId) {
      req.tree = tree;
      req.treeRole = 'owner';
      return next();
    }

    // Check if user is member
    const member = await TreeMember.findOne({ tree_id: treeId, user_id: userId });
    if (member) {
      req.tree = tree;
      req.treeRole = member.role;
      return next();
    }

    return res.status(403).json({ success: false, message: "Access denied to this tree", code: "FORBIDDEN" });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || "Internal server error", code: "INTERNAL_ERROR" });
  }
};
