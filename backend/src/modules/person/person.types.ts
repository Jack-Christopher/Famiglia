export interface Person {
  _id: string;
  tree_id: string;
  first_name: string;
  last_name?: string;
  birth_date?: Date;
  death_date?: Date;
  gender: 'male' | 'female' | 'other' | 'unknown';
  photos: string[];
  notes?: string;
  position: {
    x: number;
    y: number;
  };
  metadata: Record<string, any>;
  created_at: Date;
  updated_at: Date;
}

export interface CreatePersonDto {
  tree_id: string;
  first_name: string;
  last_name?: string;
  birth_date?: Date;
  death_date?: Date;
  gender?: 'male' | 'female' | 'other' | 'unknown';
  photos?: string[];
  notes?: string;
  position?: {
    x: number;
    y: number;
  };
  metadata?: Record<string, any>;
}

export interface UpdatePersonDto {
  first_name?: string;
  last_name?: string;
  birth_date?: Date;
  death_date?: Date;
  gender?: 'male' | 'female' | 'other' | 'unknown';
  photos?: string[];
  notes?: string;
  position?: {
    x: number;
    y: number;
  };
  metadata?: Record<string, any>;
}
