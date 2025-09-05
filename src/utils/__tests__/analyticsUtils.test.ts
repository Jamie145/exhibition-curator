import { describe, it, expect, beforeEach } from 'vitest';
import { AnalyticsManager } from '../analyticsUtils';
import { mockExhibition, mockExhibitionAnalytics } from '../../test/mocks/exhibitionMocks';
import { mockArtwork } from '../../test/mocks/artworkMocks';

describe('AnalyticsManager', () => {
  let analyticsManager: AnalyticsManager;

  beforeEach(() => {
    // Reset localStorage mock
    localStorage.clear();
    analyticsManager = AnalyticsManager.getInstance();
  });

  it('should be a singleton', () => {
    const instance1 = AnalyticsManager.getInstance();
    const instance2 = AnalyticsManager.getInstance();
    expect(instance1).toBe(instance2);
  });

  it('should track exhibition views', () => {
    analyticsManager.trackExhibitionView(mockExhibition.id);
    
    const analytics = analyticsManager.getExhibitionAnalytics(mockExhibition.id);
    expect(analytics.views).toBe(1);
    expect(analytics.exhibitionId).toBe(mockExhibition.id);
  });

  it('should track exhibition shares', () => {
    analyticsManager.trackExhibitionShare(mockExhibition.id);
    
    const analytics = analyticsManager.getExhibitionAnalytics(mockExhibition.id);
    expect(analytics.shares).toBe(1);
  });

  it('should track exhibition prints', () => {
    analyticsManager.trackExhibitionPrint(mockExhibition.id);
    
    const analytics = analyticsManager.getExhibitionAnalytics(mockExhibition.id);
    expect(analytics.prints).toBe(1);
  });

  it('should track artwork views and update popularity', () => {
    analyticsManager.trackArtworkView(mockArtwork.id, mockExhibition.id);
    
    const analytics = analyticsManager.getExhibitionAnalytics(mockExhibition.id);
    expect(analytics.popularArtworks).toHaveLength(1);
    expect(analytics.popularArtworks[0].artworkId).toBe(mockArtwork.id);
    expect(analytics.popularArtworks[0].views).toBe(1);
  });

  it('should accumulate multiple views correctly', () => {
    // Track multiple views
    analyticsManager.trackExhibitionView(mockExhibition.id);
    analyticsManager.trackExhibitionView(mockExhibition.id);
    analyticsManager.trackExhibitionView(mockExhibition.id);
    
    const analytics = analyticsManager.getExhibitionAnalytics(mockExhibition.id);
    expect(analytics.views).toBe(3);
  });

  it('should generate analytics summary', () => {
    // Track some data
    analyticsManager.trackExhibitionView(mockExhibition.id);
    analyticsManager.trackExhibitionShare(mockExhibition.id);
    analyticsManager.trackExhibitionPrint(mockExhibition.id);
    
    const summary = analyticsManager.getAnalyticsSummary();
    expect(summary.totalViews).toBe(1);
    expect(summary.totalShares).toBe(1);
    expect(summary.totalPrints).toBe(1);
    expect(summary.totalExhibitions).toBe(1);
  });

  it('should export analytics data', () => {
    analyticsManager.trackExhibitionView(mockExhibition.id);
    analyticsManager.trackExhibitionShare(mockExhibition.id);
    
    const exportData = analyticsManager.exportAnalytics();
    expect(exportData).toContain('Exhibition Analytics Export');
    expect(exportData).toContain('Total Views: 1');
    expect(exportData).toContain('Total Shares: 1');
  });

  it('should persist data to localStorage', () => {
    analyticsManager.trackExhibitionView(mockExhibition.id);
    
    // Check that data was saved to localStorage
    expect(localStorage.setItem).toHaveBeenCalled();
  });

  it('should load data from localStorage', () => {
    // Mock existing data in localStorage
    const mockData = {
      [mockExhibition.id]: {
        exhibitionId: mockExhibition.id,
        views: 5,
        shares: 2,
        prints: 1,
        viewHistory: [],
        popularArtworks: []
      }
    };
    
    localStorage.getItem.mockReturnValue(JSON.stringify(mockData));
    
    // Create new instance to trigger loading
    const newManager = new (AnalyticsManager as any)();
    const analytics = newManager.getExhibitionAnalytics(mockExhibition.id);
    
    expect(analytics.views).toBe(5);
    expect(analytics.shares).toBe(2);
    expect(analytics.prints).toBe(1);
  });

  it('should handle missing exhibition analytics gracefully', () => {
    const analytics = analyticsManager.getExhibitionAnalytics('non-existent-id');
    
    expect(analytics.exhibitionId).toBe('non-existent-id');
    expect(analytics.views).toBe(0);
    expect(analytics.shares).toBe(0);
    expect(analytics.prints).toBe(0);
    expect(analytics.viewHistory).toEqual([]);
    expect(analytics.popularArtworks).toEqual([]);
  });

  it('should update popular artworks correctly', () => {
    const artworkId1 = 'artwork-1';
    const artworkId2 = 'artwork-2';
    
    // Track views for different artworks
    analyticsManager.trackArtworkView(artworkId1, mockExhibition.id);
    analyticsManager.trackArtworkView(artworkId1, mockExhibition.id);
    analyticsManager.trackArtworkView(artworkId2, mockExhibition.id);
    
    const analytics = analyticsManager.getExhibitionAnalytics(mockExhibition.id);
    
    expect(analytics.popularArtworks).toHaveLength(2);
    // Should be sorted by views (descending)
    expect(analytics.popularArtworks[0].artworkId).toBe(artworkId1);
    expect(analytics.popularArtworks[0].views).toBe(2);
    expect(analytics.popularArtworks[1].artworkId).toBe(artworkId2);
    expect(analytics.popularArtworks[1].views).toBe(1);
  });

  it('should track view history by date', () => {
    analyticsManager.trackExhibitionView(mockExhibition.id);
    
    const analytics = analyticsManager.getExhibitionAnalytics(mockExhibition.id);
    expect(analytics.viewHistory).toHaveLength(1);
    
    const today = new Date().toISOString().split('T')[0];
    expect(analytics.viewHistory[0].date).toBe(today);
    expect(analytics.viewHistory[0].views).toBe(1);
  });
});
