import type { Artwork, SearchFilters, SearchResults } from '../../types/artwork';
import { metMuseumApi } from './metMuseumApi';
import { RijksmuseumAPI } from './rijksmuseumApi';

// API service that coordinates multiple museum APIs
export class ApiService {
  private rijksApi?: RijksmuseumAPI;

  constructor(rijksApiKey?: string) {
    if (rijksApiKey) {
      this.rijksApi = new RijksmuseumAPI(rijksApiKey);
    }
  }

  async searchAllAPIs(filters: SearchFilters, page = 1, limit = 20): Promise<SearchResults> {
    try {
      const promises: Promise<SearchResults>[] = [];
      
      // Always search Met Museum (no API key required)
      promises.push(metMuseumApi.searchArtworks(filters, page, Math.ceil(limit / 2)));
      
      // Search Rijksmuseum if API key is available
      if (this.rijksApi) {
        promises.push(this.rijksApi.searchArtworks(filters, page, Math.floor(limit / 2)));
      }

      const results = await Promise.all(promises);
      
      // Combine results from all APIs
      const combinedArtworks: Artwork[] = [];
      let totalCount = 0;
      let hasMore = false;

      results.forEach(result => {
        combinedArtworks.push(...result.artworks);
        totalCount += result.total;
        hasMore = hasMore || result.hasMore;
      });

      // Sort combined results by relevance (could be improved with better scoring)
      const sortedArtworks = this.sortArtworksByRelevance(combinedArtworks, filters.query);

      return {
        artworks: sortedArtworks.slice(0, limit),
        total: totalCount,
        page,
        hasMore,
      };
    } catch (error) {
      console.error('API Service search error:', error);
      throw new Error('Failed to search artworks from museum APIs');
    }
  }

  async searchMetMuseum(filters: SearchFilters, page = 1, limit = 20): Promise<SearchResults> {
    return metMuseumApi.searchArtworks(filters, page, limit);
  }

  async searchRijksmuseum(filters: SearchFilters, page = 1, limit = 20): Promise<SearchResults> {
    if (!this.rijksApi) {
      throw new Error('Rijksmuseum API key not configured');
    }
    return this.rijksApi.searchArtworks(filters, page, limit);
  }

  async getArtworkById(id: string): Promise<Artwork | null> {
    const [source, objectId] = id.split('-', 2);
    
    switch (source) {
      case 'met':
        return metMuseumApi.getArtworkDetails(parseInt(objectId));
      case 'rijks':
        if (!this.rijksApi) {
          throw new Error('Rijksmuseum API key not configured');
        }
        return this.rijksApi.getArtworkDetails(objectId);
      default:
        throw new Error(`Unknown artwork source: ${source}`);
    }
  }

  private sortArtworksByRelevance(artworks: Artwork[], query: string): Artwork[] {
    const queryLower = query.toLowerCase();
    
    return artworks.sort((a, b) => {
      // Simple relevance scoring based on title and artist matches
      const scoreA = this.calculateRelevanceScore(a, queryLower);
      const scoreB = this.calculateRelevanceScore(b, queryLower);
      
      return scoreB - scoreA; // Higher score first
    });
  }

  private calculateRelevanceScore(artwork: Artwork, query: string): number {
    let score = 0;
    
    // Title exact match gets highest score
    if (artwork.title.toLowerCase().includes(query)) {
      score += 10;
    }
    
    // Artist match gets high score
    if (artwork.artist.toLowerCase().includes(query)) {
      score += 8;
    }
    
    // Medium/description match gets medium score
    if (artwork.medium?.toLowerCase().includes(query)) {
      score += 5;
    }
    
    if (artwork.description?.toLowerCase().includes(query)) {
      score += 3;
    }
    
    // Has image gets bonus points
    if (artwork.imageUrl) {
      score += 2;
    }
    
    return score;
  }
}

// Export singleton instance (API keys can be set via environment variables)
export const apiService = new ApiService(
  import.meta.env.VITE_RIJKS_API_KEY
);
