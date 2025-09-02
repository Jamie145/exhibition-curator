import axios from 'axios';
import type { Artwork, SearchFilters, SearchResults } from '../../types/artwork';
import { metMuseumLimiter } from '../../utils/rateLimiter';

// Met Museum API response interfaces
interface MetSearchResponse {
  total: number;
  objectIDs: number[] | null;
}

interface MetArtworkResponse {
  objectID: number;
  title: string;
  artistDisplayName: string;
  artistDisplayBio: string;
  objectDate: string;
  medium: string;
  dimensions: string;
  creditLine: string;
  primaryImage: string;
  primaryImageSmall: string;
  additionalImages: string[];
  department: string;
  objectName: string;
  culture: string;
  period: string;
  isPublicDomain: boolean;
  objectURL: string;
}

export class MetMuseumAPI {
  private readonly baseUrl = 'https://collectionapi.metmuseum.org/public/collection/v1';

  async searchArtworks(filters: SearchFilters, page = 1, limit = 20): Promise<SearchResults> {
    try {
      // Rate limiting
      await metMuseumLimiter.waitIfNeeded();
      
      // Build search parameters - use artist name as query if main query is empty
      const searchQuery = filters.query.trim() || filters.artist?.trim() || '';
      const params = new URLSearchParams({
        q: searchQuery,
        hasImages: filters.hasImages ? 'true' : 'false',
      });

      // Add optional filters
      if (filters.medium) {
        params.append('medium', filters.medium);
      }
      if (filters.dateFrom && filters.dateTo) {
        params.append('dateBegin', filters.dateFrom.toString());
        params.append('dateEnd', filters.dateTo.toString());
      }

      const response = await axios.get<MetSearchResponse>(`${this.baseUrl}/search?${params}`);
      const { objectIDs, total } = response.data;

      if (!objectIDs || objectIDs.length === 0) {
        return {
          artworks: [],
          total: 0,
          page,
          hasMore: false,
        };
      }

      // Calculate pagination
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedIds = objectIDs.slice(startIndex, endIndex);

      // Fetch artwork details for the current page
      const artworks = await this.getMultipleArtworks(paginatedIds);

      return {
        artworks,
        total,
        page,
        hasMore: endIndex < objectIDs.length,
      };
    } catch (error) {
      console.error('Met Museum API search error:', error);
      throw new Error('Failed to search artworks from Met Museum');
    }
  }

  async getArtworkDetails(objectId: number): Promise<Artwork | null> {
    try {
      // Rate limiting
      await metMuseumLimiter.waitIfNeeded();
      
      const response = await axios.get<MetArtworkResponse>(`${this.baseUrl}/objects/${objectId}`);
      return this.normalizeArtwork(response.data);
    } catch (error) {
      console.error(`Failed to fetch artwork ${objectId}:`, error);
      return null;
    }
  }

  async getMultipleArtworks(ids: number[]): Promise<Artwork[]> {
    const promises = ids.map(id => this.getArtworkDetails(id));
    const results = await Promise.all(promises);
    return results.filter((artwork): artwork is Artwork => artwork !== null);
  }

  private normalizeArtwork(metArtwork: MetArtworkResponse): Artwork {
    return {
      id: `met-${metArtwork.objectID}`,
      title: metArtwork.title || 'Untitled',
      artist: metArtwork.artistDisplayName || 'Unknown Artist',
      artistBio: metArtwork.artistDisplayBio || undefined,
      date: metArtwork.objectDate || 'Unknown Date',
      medium: metArtwork.medium || undefined,
      dimensions: metArtwork.dimensions || undefined,
      description: metArtwork.objectName || undefined,
      imageUrl: metArtwork.primaryImage || undefined,
      thumbnailUrl: metArtwork.primaryImageSmall || undefined,
      culture: metArtwork.culture || undefined,
      department: metArtwork.department || undefined,
      creditLine: metArtwork.creditLine || undefined,
      sourceApi: 'met',
      sourceUrl: metArtwork.objectURL || undefined,
      copyright: metArtwork.isPublicDomain ? 'Public Domain' : undefined,
    };
  }
}

// Export singleton instance
export const metMuseumApi = new MetMuseumAPI();
