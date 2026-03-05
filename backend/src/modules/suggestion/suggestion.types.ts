export interface Suggestion {
  _id: string;
  tree_id: string;
  person_id?: string;
  relationship_id?: string;
  type: 'create' | 'update' | 'delete';
  data: Record<string, any>;
  suggested_by: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by?: string;
  reviewed_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface CreateSuggestionDto {
  tree_id: string;
  person_id?: string;
  relationship_id?: string;
  type: 'create' | 'update' | 'delete';
  data: Record<string, any>;
}
