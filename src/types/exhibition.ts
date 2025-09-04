import type { Artwork } from './artwork';

// Exhibition interface for creating and managing exhibitions
export interface Exhibition {
  id: string;
  title: string;
  description?: string;
  curatorNotes?: string;
  artworks: Artwork[];
  createdAt: Date;
  updatedAt: Date;
  isPublic?: boolean;
  theme?: string;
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
  curatorNotes?: string;
  theme?: string;
  isPublic?: boolean;
}

// Exhibition preview settings
export interface ExhibitionPreviewSettings {
  autoAdvance: boolean;
  slideInterval: number; // in seconds
  showMetadata: boolean;
  fullScreen: boolean;
}
