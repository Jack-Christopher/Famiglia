export interface Tree {
  _id: string;
  user_id: string;
  name: string;
  description?: string;
  is_public: boolean;
  settings: {
    layout: 'hierarchical' | 'radial' | 'custom';
  };
  created_at: Date;
  updated_at: Date;
}

export interface CreateTreeDto {
  name: string;
  description?: string;
  is_public?: boolean;
  settings?: {
    layout?: 'hierarchical' | 'radial' | 'custom';
  };
}

export interface UpdateTreeDto {
  name?: string;
  description?: string;
  is_public?: boolean;
  settings?: {
    layout?: 'hierarchical' | 'radial' | 'custom';
  };
}
