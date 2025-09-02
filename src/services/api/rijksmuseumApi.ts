import axios from 'axios';
import type { Artwork, SearchFilters, SearchResults } from '../../types/artwork';

// Rijksmuseum API response interfaces
interface RijksSearchResponse {
  elapsedMilliseconds: number;
  count: number;
  artObjects: RijksArtworkSummary[];
  countFacets: Record<string, unknown>;
  facets: any[];
}

interface RijksArtworkSummary {
  links: {
    self: string;
    web: string;
  };
  id: string;
  objectNumber: string;
  title: string;
  hasImage: boolean;
  principalOrFirstMaker: string;
  longTitle: string;
  showImage: boolean;
  permitDownload: boolean;
  webImage?: {
    guid: string;
    offsetPercentageX: number;
    offsetPercentageY: number;
    width: number;
    height: number;
    url: string;
  };
  headerImage?: {
    guid: string;
    offsetPercentageX: number;
    offsetPercentageY: number;
    width: number;
    height: number;
    url: string;
  };
}

interface RijksArtworkDetails extends RijksArtworkSummary {
  dating: {
    presentingDate: string;
    year: number;
  };
  materials: string[];
  techniques: string[];
  description: string;
  plaqueDescriptionEnglish?: string;
  dimensions: Array<{
    unit: string;
    type: string;
    value: string;
  }>;
}

export class RijksmuseumAPI {
  private readonly baseUrl = 'https://www.rijksmuseum.nl/api/en/collection';
  private readonly apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async searchArtworks(filters: SearchFilters, page = 1, limit = 20): Promise<SearchResults> {
    try {
      const params = new URLSearchParams({
        key: this.apiKey,
        q: filters.query,
        imgonly: filters.hasImages ? 'true' : 'false',
        ps: limit.toString(),
        p: page.toString(),
        s: 'relevance',
        format: 'json'
      });

      // Add optional filters
      if (filters.artist) {
        params.append('involvedMaker', filters.artist);
      }

      const response = await axios.get<RijksSearchResponse>(`${this.baseUrl}?${params}`, {
        headers: { 'Accept': 'application/json' }
      });

      const { artObjects, count } = response.data;
      const artworks = artObjects.map(obj => this.normalizeArtwork(obj));

      return {
        artworks,
        total: count,
        page,
        hasMore: page * limit < count,
      };
    } catch (error) {
      console.error('Rijksmuseum API search error:', error);
      throw new Error('Failed to search artworks from Rijksmuseum');
    }
  }

  async getArtworkDetails(objectNumber: string): Promise<Artwork | null> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/${objectNumber}?key=${this.apiKey}&format=json`,
        { headers: { 'Accept': 'application/json' } }
      );

      const artworkData = response.data.artObject;
      return this.normalizeDetailedArtwork(artworkData);
    } catch (error) {
      console.error(`Failed to fetch Rijksmuseum artwork ${objectNumber}:`, error);
      return null;
    }
  }

  private normalizeArtwork(rijksArtwork: RijksArtworkSummary): Artwork {
    return {
      id: `rijks-${rijksArtwork.objectNumber}`,
      title: rijksArtwork.title || 'Untitled',
      artist: rijksArtwork.principalOrFirstMaker || 'Unknown Artist',
      date: 'Unknown Date', // Will be filled in detailed view
      imageUrl: rijksArtwork.webImage?.url,
      thumbnailUrl: rijksArtwork.headerImage?.url,
      sourceApi: 'rijks',
      sourceUrl: rijksArtwork.links.web,
      copyright: 'CC0 1.0 Universal (CC0 1.0) - Rijksmuseum, Amsterdam',
    };
  }

  private normalizeDetailedArtwork(rijksArtwork: RijksArtworkDetails): Artwork {
    const dimensions = rijksArtwork.dimensions
      ?.map(d => `${d.value} ${d.unit} (${d.type})`)
      .join(', ');

    return {
      id: `rijks-${rijksArtwork.objectNumber}`,
      title: rijksArtwork.title || 'Untitled',
      artist: rijksArtwork.principalOrFirstMaker || 'Unknown Artist',
      date: rijksArtwork.dating?.presentingDate || 'Unknown Date',
      medium: rijksArtwork.materials?.join(', ') || undefined,
      dimensions: dimensions || undefined,
      description: rijksArtwork.plaqueDescriptionEnglish || rijksArtwork.description || undefined,
      imageUrl: rijksArtwork.webImage?.url,
      thumbnailUrl: rijksArtwork.headerImage?.url,
      sourceApi: 'rijks',
      sourceUrl: rijksArtwork.links.web,
      copyright: 'CC0 1.0 Universal (CC0 1.0) - Rijksmuseum, Amsterdam',
    };
  }
}

// Note: API key will need to be provided when instantiating
// export const rijksmuseumApi = new RijksmuseumAPI('YOUR_API_KEY');
