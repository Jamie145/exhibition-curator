// Base artwork interface that all APIs will normalize to
export interface Artwork {
  id: string;
  title: string;
  artist: string;
  artistBio?: string;
  date: string;
  medium?: string;
  dimensions?: string;
  description?: string;
  imageUrl?: string;
  thumbnailUrl?: string;
  culture?: string;
  department?: string;
  creditLine?: string;
  sourceApi: 'met' | 'rijks' | 'aic' | 'harvard' | 'va';
  sourceUrl?: string;
  copyright?: string;
}

// Search filters interface
export interface SearchFilters {
  query: string;
  artist?: string;
  medium?: string;
  dateFrom?: number;
  dateTo?: number;
  hasImages?: boolean;
  department?: string;
}

// Search results interface
export interface SearchResults {
  artworks: Artwork[];
  total: number;
  page: number;
  hasMore: boolean;
}

// API response status
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  loading: boolean;
}
