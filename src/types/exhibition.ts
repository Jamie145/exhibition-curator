import type { Artwork } from './artwork';

// Exhibition interface for creating and managing exhibitions
export interface Exhibition {
  id: string;
  title: string;
  description?: string;
  artworks: Artwork[];
  createdAt: Date;
  updatedAt: Date;
}

// Collection interface for temporary artwork storage
export interface Collection {
  id: string;
  name: string;
  artworks: Artwork[];
  createdAt: Date;
}

// Exhibition creation form data
export interface ExhibitionFormData {
  title: string;
  description?: string;
  artworkIds: string[];
}
