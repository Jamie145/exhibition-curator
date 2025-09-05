export interface ExhibitionAnalytics {
  id: string;
  exhibitionId: string;
  views: number;
  shares: number;
  prints: number;
  artworkViews: { [artworkId: string]: number };
  createdAt: Date;
  lastViewed: Date;
  viewHistory: ViewEvent[];
  popularArtworks: ArtworkPopularity[];
}

export interface ViewEvent {
  timestamp: Date;
  type: 'view' | 'share' | 'print' | 'artwork_view';
  artworkId?: string;
  duration?: number; // in seconds
}

export interface ArtworkPopularity {
  artworkId: string;
  title: string;
  artist: string;
  views: number;
  averageViewTime: number;
}

export interface AnalyticsSummary {
  totalExhibitions: number;
  totalViews: number;
  totalShares: number;
  totalPrints: number;
  mostPopularExhibition: {
    id: string;
    title: string;
    views: number;
  } | null;
  mostPopularArtwork: ArtworkPopularity | null;
  averageExhibitionSize: number;
  creationTrends: {
    thisWeek: number;
    thisMonth: number;
    total: number;
  };
}

class AnalyticsManager {
  private static instance: AnalyticsManager;
  private analytics: Map<string, ExhibitionAnalytics> = new Map();
  private readonly STORAGE_KEY = 'exhibition-analytics';

  private constructor() {
    this.loadAnalytics();
  }

  public static getInstance(): AnalyticsManager {
    if (!AnalyticsManager.instance) {
      AnalyticsManager.instance = new AnalyticsManager();
    }
    return AnalyticsManager.instance;
  }

  private loadAnalytics(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        Object.entries(data).forEach(([key, value]: [string, any]) => {
          this.analytics.set(key, {
            ...value,
            createdAt: new Date(value.createdAt),
            lastViewed: new Date(value.lastViewed),
            viewHistory: value.viewHistory.map((event: any) => ({
              ...event,
              timestamp: new Date(event.timestamp)
            }))
          });
        });
      }
    } catch (error) {
      console.error('Failed to load analytics:', error);
    }
  }

  private saveAnalytics(): void {
    try {
      const data = Object.fromEntries(this.analytics);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save analytics:', error);
    }
  }

  public initializeExhibition(exhibitionId: string): void {
    if (!this.analytics.has(exhibitionId)) {
      const analytics: ExhibitionAnalytics = {
        id: `analytics-${exhibitionId}`,
        exhibitionId,
        views: 0,
        shares: 0,
        prints: 0,
        artworkViews: {},
        createdAt: new Date(),
        lastViewed: new Date(),
        viewHistory: [],
        popularArtworks: []
      };
      this.analytics.set(exhibitionId, analytics);
      this.saveAnalytics();
    }
  }

  public trackExhibitionView(exhibitionId: string): void {
    this.initializeExhibition(exhibitionId);
    const analytics = this.analytics.get(exhibitionId)!;
    
    analytics.views++;
    analytics.lastViewed = new Date();
    analytics.viewHistory.push({
      timestamp: new Date(),
      type: 'view'
    });

    this.analytics.set(exhibitionId, analytics);
    this.saveAnalytics();
  }

  public trackExhibitionShare(exhibitionId: string): void {
    this.initializeExhibition(exhibitionId);
    const analytics = this.analytics.get(exhibitionId)!;
    
    analytics.shares++;
    analytics.viewHistory.push({
      timestamp: new Date(),
      type: 'share'
    });

    this.analytics.set(exhibitionId, analytics);
    this.saveAnalytics();
  }

  public trackExhibitionPrint(exhibitionId: string): void {
    this.initializeExhibition(exhibitionId);
    const analytics = this.analytics.get(exhibitionId)!;
    
    analytics.prints++;
    analytics.viewHistory.push({
      timestamp: new Date(),
      type: 'print'
    });

    this.analytics.set(exhibitionId, analytics);
    this.saveAnalytics();
  }

  public trackArtworkView(exhibitionId: string, artworkId: string, duration?: number): void {
    this.initializeExhibition(exhibitionId);
    const analytics = this.analytics.get(exhibitionId)!;
    
    analytics.artworkViews[artworkId] = (analytics.artworkViews[artworkId] || 0) + 1;
    analytics.viewHistory.push({
      timestamp: new Date(),
      type: 'artwork_view',
      artworkId,
      duration
    });

    this.analytics.set(exhibitionId, analytics);
    this.saveAnalytics();
  }

  public getExhibitionAnalytics(exhibitionId: string): ExhibitionAnalytics | null {
    return this.analytics.get(exhibitionId) || null;
  }

  public updatePopularArtworks(exhibitionId: string, artworks: any[]): void {
    const analytics = this.analytics.get(exhibitionId);
    if (!analytics) return;

    const popularArtworks: ArtworkPopularity[] = artworks
      .map(artwork => {
        const views = analytics.artworkViews[artwork.id] || 0;
        const artworkEvents = analytics.viewHistory.filter(
          event => event.type === 'artwork_view' && event.artworkId === artwork.id
        );
        const totalDuration = artworkEvents.reduce((sum, event) => sum + (event.duration || 0), 0);
        const averageViewTime = artworkEvents.length > 0 ? totalDuration / artworkEvents.length : 0;

        return {
          artworkId: artwork.id,
          title: artwork.title,
          artist: artwork.artist || 'Unknown Artist',
          views,
          averageViewTime
        };
      })
      .filter(artwork => artwork.views > 0)
      .sort((a, b) => b.views - a.views);

    analytics.popularArtworks = popularArtworks;
    this.analytics.set(exhibitionId, analytics);
    this.saveAnalytics();
  }

  public getAnalyticsSummary(exhibitions: any[]): AnalyticsSummary {
    const allAnalytics = Array.from(this.analytics.values());
    
    const totalViews = allAnalytics.reduce((sum, analytics) => sum + analytics.views, 0);
    const totalShares = allAnalytics.reduce((sum, analytics) => sum + analytics.shares, 0);
    const totalPrints = allAnalytics.reduce((sum, analytics) => sum + analytics.prints, 0);

    // Find most popular exhibition
    let mostPopularExhibition = null;
    if (allAnalytics.length > 0) {
      const mostViewed = allAnalytics.reduce((max, current) => 
        current.views > max.views ? current : max
      );
      const exhibition = exhibitions.find(ex => ex.id === mostViewed.exhibitionId);
      if (exhibition) {
        mostPopularExhibition = {
          id: exhibition.id,
          title: exhibition.title,
          views: mostViewed.views
        };
      }
    }

    // Find most popular artwork across all exhibitions
    let mostPopularArtwork = null;
    const allArtworks = allAnalytics.flatMap(analytics => analytics.popularArtworks);
    if (allArtworks.length > 0) {
      mostPopularArtwork = allArtworks.reduce((max, current) => 
        current.views > max.views ? current : max
      );
    }

    // Calculate creation trends
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const thisWeek = exhibitions.filter(ex => new Date(ex.createdAt) >= oneWeekAgo).length;
    const thisMonth = exhibitions.filter(ex => new Date(ex.createdAt) >= oneMonthAgo).length;

    const averageExhibitionSize = exhibitions.length > 0 
      ? exhibitions.reduce((sum, ex) => sum + ex.artworks.length, 0) / exhibitions.length 
      : 0;

    return {
      totalExhibitions: exhibitions.length,
      totalViews,
      totalShares,
      totalPrints,
      mostPopularExhibition,
      mostPopularArtwork,
      averageExhibitionSize: Math.round(averageExhibitionSize * 10) / 10,
      creationTrends: {
        thisWeek,
        thisMonth,
        total: exhibitions.length
      }
    };
  }

  public getViewTrends(exhibitionId: string, days: number = 7): { date: string; views: number }[] {
    const analytics = this.analytics.get(exhibitionId);
    if (!analytics) return [];

    const now = new Date();
    const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    
    const trends: { [date: string]: number } = {};
    
    // Initialize all dates with 0 views
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      trends[dateStr] = 0;
    }

    // Count views per day
    analytics.viewHistory
      .filter(event => event.type === 'view' && event.timestamp >= startDate)
      .forEach(event => {
        const dateStr = event.timestamp.toISOString().split('T')[0];
        if (trends[dateStr] !== undefined) {
          trends[dateStr]++;
        }
      });

    return Object.entries(trends)
      .map(([date, views]) => ({ date, views }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  public clearAnalytics(): void {
    this.analytics.clear();
    localStorage.removeItem(this.STORAGE_KEY);
  }

  public exportAnalytics(): string {
    const data = Object.fromEntries(this.analytics);
    return JSON.stringify(data, null, 2);
  }
}

export const analyticsManager = AnalyticsManager.getInstance();
