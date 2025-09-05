import type { Exhibition } from '../../types/exhibition';
import { mockArtworkList } from './artworkMocks';

export const mockExhibition: Exhibition = {
  id: 'test-exhibition-1',
  title: 'Test Exhibition',
  description: 'A test exhibition for unit testing',
  curatorNotes: 'These are test curator notes',
  artworks: mockArtworkList.slice(0, 2),
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  theme: 'Modern Art',
  isPublic: false
};

export const mockExhibitionList: Exhibition[] = [
  mockExhibition,
  {
    ...mockExhibition,
    id: 'test-exhibition-2',
    title: 'Second Test Exhibition',
    description: 'Another test exhibition',
    artworks: [mockArtworkList[2]],
    theme: 'Contemporary Art'
  }
];

export const mockExhibitionAnalytics = {
  exhibitionId: 'test-exhibition-1',
  views: 25,
  shares: 5,
  prints: 2,
  viewHistory: [
    { date: '2024-01-01', views: 10 },
    { date: '2024-01-02', views: 15 }
  ],
  popularArtworks: [
    { artworkId: 'test-artwork-1', views: 15 },
    { artworkId: 'test-artwork-2', views: 10 }
  ]
};
