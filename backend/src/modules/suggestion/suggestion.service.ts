const repo = require("./suggestion.repository");
const Tree = require("../../database/models/Tree");
const TreeMember = require("../../database/models/TreeMember");
const Person = require("../../database/models/Person");
const Relationship = require("../../database/models/Relationship");

async function hasTreeAccess(treeId: string, userId: string): Promise<boolean> {
  const tree = await Tree.findById(treeId);
  if (!tree) return false;
  if (tree.user_id.toString() === userId) return true;
  const member = await TreeMember.findOne({ tree_id: treeId, user_id: userId });
  return !!member;
}

async function canCreateSuggestion(treeId: string, userId: string): Promise<boolean> {
  const tree = await Tree.findById(treeId);
  if (!tree) return false;
  
  // Owner and admin can always create suggestions (though they usually just edit)
  if (tree.user_id.toString() === userId) return true;
  
  const member = await TreeMember.findOne({ tree_id: treeId, user_id: userId });
  if (!member) return false;
  
  // Suggester, editor, admin can create suggestions
  return ['suggester', 'editor', 'admin'].includes(member.role);
}

async function canReviewSuggestion(treeId: string, userId: string): Promise<boolean> {
  const tree = await Tree.findById(treeId);
  if (!tree) return false;
  
  // Owner can always review
  if (tree.user_id.toString() === userId) return true;
  
  const member = await TreeMember.findOne({ tree_id: treeId, user_id: userId });
  if (!member) return false;
  
  // Editor and admin can review suggestions
  return ['editor', 'admin'].includes(member.role);
}

module.exports = {
  async getAll(treeId: string, userId: string, status?: string) {
    if (!await hasTreeAccess(treeId, userId)) {
      throw new Error("Access denied to this tree");
    }
    return repo.findAll(treeId, status);
  },

  async getOne(id: string, userId: string) {
    const suggestion = await repo.findById(id);
    if (!suggestion) return null;
    
    if (!await hasTreeAccess(suggestion.tree_id.toString(), userId)) {
      throw new Error("Access denied to this tree");
    }
    return suggestion;
  },

  async create(dto: any, userId: string) {
    if (!await canCreateSuggestion(dto.tree_id, userId)) {
      throw new Error("You don't have permission to create suggestions");
    }

    // Validate that person_id or relationship_id exists if provided
    if (dto.person_id) {
      const person = await Person.findById(dto.person_id);
      if (!person || person.tree_id.toString() !== dto.tree_id) {
        throw new Error("Person not found in this tree");
      }
    }

    if (dto.relationship_id) {
      const relationship = await Relationship.findById(dto.relationship_id);
      if (!relationship || relationship.tree_id.toString() !== dto.tree_id) {
        throw new Error("Relationship not found in this tree");
      }
    }

    return repo.create({
      ...dto,
      suggested_by: userId,
      status: 'pending'
    });
  },

  async approve(id: string, userId: string) {
    const suggestion = await repo.findById(id);
    if (!suggestion) {
      throw new Error("Suggestion not found");
    }

    if (suggestion.status !== 'pending') {
      throw new Error("Suggestion is not pending");
    }

    if (!await canReviewSuggestion(suggestion.tree_id.toString(), userId)) {
      throw new Error("You don't have permission to approve suggestions");
    }

    // Apply the suggestion based on type
    if (suggestion.type === 'create') {
      if (suggestion.person_id) {
        // This shouldn't happen for create, but handle it
        throw new Error("Invalid suggestion: create type with existing person_id");
      }
      if (suggestion.relationship_id) {
        throw new Error("Invalid suggestion: create type with existing relationship_id");
      }
      // Create new person or relationship based on data
      if (suggestion.data.tree_id) {
        // Creating a person
        const Person = require("../../database/models/Person");
        await Person.create(suggestion.data);
      } else {
        // Creating a relationship
        const Relationship = require("../../database/models/Relationship");
        await Relationship.create(suggestion.data);
      }
    } else if (suggestion.type === 'update') {
      if (suggestion.person_id) {
        const Person = require("../../database/models/Person");
        await Person.findByIdAndUpdate(suggestion.person_id, suggestion.data);
      }
      if (suggestion.relationship_id) {
        const Relationship = require("../../database/models/Relationship");
        await Relationship.findByIdAndUpdate(suggestion.relationship_id, suggestion.data);
      }
    } else if (suggestion.type === 'delete') {
      if (suggestion.person_id) {
        const Person = require("../../database/models/Person");
        await Person.findByIdAndDelete(suggestion.person_id);
      }
      if (suggestion.relationship_id) {
        const Relationship = require("../../database/models/Relationship");
        await Relationship.findByIdAndDelete(suggestion.relationship_id);
      }
    }

    // Update suggestion status
    return repo.update(id, {
      status: 'approved',
      reviewed_by: userId,
      reviewed_at: new Date()
    });
  },

  async reject(id: string, userId: string) {
    const suggestion = await repo.findById(id);
    if (!suggestion) {
      throw new Error("Suggestion not found");
    }

    if (suggestion.status !== 'pending') {
      throw new Error("Suggestion is not pending");
    }

    if (!await canReviewSuggestion(suggestion.tree_id.toString(), userId)) {
      throw new Error("You don't have permission to reject suggestions");
    }

    return repo.update(id, {
      status: 'rejected',
      reviewed_by: userId,
      reviewed_at: new Date()
    });
  },

  async remove(id: string, userId: string) {
    const suggestion = await repo.findById(id);
    if (!suggestion) return null;
    
    // Only the suggester or reviewer can delete
    if (suggestion.suggested_by.toString() !== userId && 
        suggestion.reviewed_by?.toString() !== userId) {
      throw new Error("You don't have permission to delete this suggestion");
    }
    
    return repo.delete(id);
  }
};
