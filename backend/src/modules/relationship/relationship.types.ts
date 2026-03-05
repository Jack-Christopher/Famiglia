export interface Relationship {
  _id: string;
  tree_id: string;
  type: 'parent' | 'child' | 'spouse' | 'sibling' | 'adopted_parent' | 'adopted_child' | 'step_parent' | 'step_child' | 'guardian' | 'ward';
  from_person_id: string;
  to_person_id: string;
  metadata: {
    date?: Date;
    location?: string;
    notes?: string;
  };
  is_verified: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateRelationshipDto {
  tree_id: string;
  type: Relationship['type'];
  from_person_id: string;
  to_person_id: string;
  metadata?: {
    date?: Date;
    location?: string;
    notes?: string;
  };
  is_verified?: boolean;
}

export interface UpdateRelationshipDto {
  type?: Relationship['type'];
  metadata?: {
    date?: Date;
    location?: string;
    notes?: string;
  };
  is_verified?: boolean;
}
