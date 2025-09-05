import type { Artwork } from '../../types/artwork';

export const mockArtwork: Artwork = {
  id: 'test-artwork-1',
  title: 'Test Artwork',
  artist: 'Test Artist',
  date: '1900',
  medium: 'Oil on canvas',
  dimensions: '100 x 80 cm',
  culture: 'European',
  period: '20th century',
  department: 'Paintings',
  creditLine: 'Test Museum Collection',
  imageUrl: 'https://example.com/test-image.jpg',
  thumbnailUrl: 'https://example.com/test-thumb.jpg',
  objectUrl: 'https://example.com/test-object',
  source: 'met' as const,
  sourceId: 'test-met-id',
  isPublicDomain: true,
  tags: ['painting', 'portrait'],
  description: 'A test artwork for unit testing',
  classification: 'Paintings',
  objectName: 'Painting',
  repository: 'Test Museum',
  rightsAndReproduction: 'Public Domain'
};

export const mockArtworkList: Artwork[] = [
  mockArtwork,
  {
    ...mockArtwork,
    id: 'test-artwork-2',
    title: 'Second Test Artwork',
    artist: 'Another Artist',
    date: '1850',
    medium: 'Watercolor',
    sourceId: 'test-met-id-2'
  },
  {
    ...mockArtwork,
    id: 'test-artwork-3',
    title: 'Third Test Artwork',
    artist: 'Third Artist',
    date: '1920',
    medium: 'Sculpture',
    sourceId: 'test-met-id-3'
  }
];

export const mockSearchResults = {
  artworks: mockArtworkList,
  total: 3,
  hasMore: false
};
