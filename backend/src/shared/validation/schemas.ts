const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const relationshipTypes = [
  "parent",
  "child",
  "spouse",
  "sibling",
  "adopted_parent",
  "adopted_child",
  "step_parent",
  "step_child",
  "guardian",
  "ward",
];

const memberRoles = ["owner", "admin", "editor", "viewer", "suggester"];

const nodePositions = Joi.object().pattern(
  Joi.string(),
  Joi.object({
    x: Joi.number().required(),
    y: Joi.number().required(),
  })
);

const metadataSchema = Joi.object({
  date: Joi.date().iso().allow(null, ""),
  location: Joi.string().allow("").max(500),
  notes: Joi.string().allow("").max(5000),
}).unknown(true);

const personFields = {
  first_name: Joi.string().min(1).max(100),
  last_name: Joi.string().allow("").max(100),
  birth_date: Joi.date().iso().allow(null),
  death_date: Joi.date().iso().allow(null),
  gender: Joi.string().valid("male", "female", "other", "unknown"),
  photos: Joi.array().items(Joi.string()),
  notes: Joi.string().allow("").max(5000),
  position: Joi.object({ x: Joi.number(), y: Joi.number() }),
  metadata: Joi.object().unknown(true),
};

const relationshipFields = {
  type: Joi.string().valid(...relationshipTypes),
  from_person_id: objectId,
  to_person_id: objectId,
  is_verified: Joi.boolean(),
  metadata: metadataSchema,
};

const suggestionPersonCreate = Joi.object({
  ...personFields,
  first_name: personFields.first_name.required(),
});
const suggestionPersonUpdate = Joi.object(personFields).min(1);
const suggestionRelationshipCreate = Joi.object({
  ...relationshipFields,
  type: relationshipFields.type.required(),
  from_person_id: relationshipFields.from_person_id.required(),
  to_person_id: relationshipFields.to_person_id.required(),
});
const suggestionRelationshipUpdate = Joi.object(relationshipFields).min(1);

const importPerson = Joi.object({
  _id: Joi.string().min(1).max(100).required(),
  first_name: Joi.string().min(1).max(100).required(),
  last_name: Joi.string().allow("").max(100).optional(),
  birth_date: Joi.date().iso().allow(null, "").optional(),
  death_date: Joi.date().iso().allow(null, "").optional(),
  gender: Joi.string().valid("male", "female", "other", "unknown").optional(),
  photos: Joi.array().items(Joi.string()).optional(),
  notes: Joi.string().allow("").max(5000).optional(),
  metadata: Joi.object().unknown(true).optional(),
}).unknown(false);

const importRelationship = Joi.object({
  type: Joi.string().valid(...relationshipTypes).required(),
  from_person_id: Joi.string().min(1).max(100).required(),
  to_person_id: Joi.string().min(1).max(100).required(),
  metadata: metadataSchema.optional(),
  is_verified: Joi.boolean().optional(),
}).unknown(false);

module.exports = {
  objectId,
  authRegister: Joi.object({
    email: Joi.string().trim().lowercase().email().max(254).required(),
    password: Joi.string().min(8).max(128).required(),
    fullname: Joi.string().trim().min(1).max(200).required(),
  }),
  authLogin: Joi.object({
    email: Joi.string().trim().lowercase().email().max(254).required(),
    password: Joi.string().min(1).max(128).required(),
  }),
  treeCreate: Joi.object({
    name: Joi.string().min(1).max(200).required(),
    description: Joi.string().allow("").max(2000).optional(),
    is_public: Joi.boolean().optional(),
  }),
  treeUpdate: Joi.object({
    name: Joi.string().min(1).max(200).optional(),
    description: Joi.string().allow("").max(2000).optional(),
    is_public: Joi.boolean().optional(),
  }).min(1),
  treeLayout: Joi.object({
    positions: nodePositions.required(),
  }),
  treeImport: Joi.object({
    format: Joi.string().valid("famiglia-tree").required(),
    version: Joi.number().integer().valid(1).required(),
    exported_at: Joi.string().isoDate().optional(),
    tree_name: Joi.string().allow("").max(200).optional(),
    persons: Joi.array().items(importPerson).max(5000).required(),
    relationships: Joi.array().items(importRelationship).max(20000).required(),
    node_positions: nodePositions.default({}),
  }),
  personCreate: Joi.object({
    tree_id: objectId.required(),
    ...personFields,
    first_name: personFields.first_name.required(),
  }),
  personUpdate: Joi.object(personFields).min(1),
  personPosition: Joi.object({
    x: Joi.number().required(),
    y: Joi.number().required(),
  }),
  personQuery: Joi.object({
    tree_id: objectId.required(),
  }),
  personSearchQuery: Joi.object({
    tree_id: objectId.required(),
    q: Joi.string().min(1).max(100).required(),
  }),
  relationshipCreate: Joi.object({
    tree_id: objectId.required(),
    ...relationshipFields,
    type: relationshipFields.type.required(),
    from_person_id: relationshipFields.from_person_id.required(),
    to_person_id: relationshipFields.to_person_id.required(),
  }),
  relationshipUpdate: Joi.object(relationshipFields).min(1),
  relationshipListQuery: Joi.object({
    tree_id: objectId.required(),
  }),
  inviteMember: Joi.object({
    email: Joi.string().email().required(),
    role: Joi.string().valid(...memberRoles.filter((r: string) => r !== "owner")).default("viewer"),
  }),
  updateMemberRole: Joi.object({
    role: Joi.string().valid(...memberRoles.filter((r: string) => r !== "owner")).required(),
  }),
  suggestionCreate: Joi.object({
    tree_id: objectId.required(),
    type: Joi.string().valid("create", "update", "delete").required(),
    entity: Joi.string().valid("person", "relationship").required(),
    person_id: objectId.optional(),
    relationship_id: objectId.optional(),
    data: Joi.object().unknown(true).default({}),
  }),
  suggestionListQuery: Joi.object({
    tree_id: objectId.required(),
    status: Joi.string().valid("pending", "approved", "rejected").optional(),
  }),
  relationshipTypes,
  suggestionPersonCreate,
  suggestionPersonUpdate,
  suggestionRelationshipCreate,
  suggestionRelationshipUpdate,
};
export {};
