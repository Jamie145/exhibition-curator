# Rijksmuseum API Research

## Basic Information
- **API Name**: Rijksmuseum API
- **Website**: https://www.rijksmuseum.nl/
- **Documentation URL**: https://data.rijksmuseum.nl/object-metadata/api/
- **Authentication**: API Key Required (Free with registration)
- **Rate Limits**: 10 requests per second, 4500 per hour
- **Pricing**: Free for non-commercial use
- **Last Updated**: 2025-09-01

## Setup & Authentication
1. Register for an API key at: https://data.rijksmuseum.nl/account/
2. Include the API key in requests as a query parameter: `key=YOUR_API_KEY`
3. Set the `Accept` header to `application/json`

## Endpoints & Features

### Search Artworks
- **Endpoint**: `https://www.rijksmuseum.nl/api/en/collection`
- **Method**: GET
- **Parameters**:
  - `q`: Free text search
  - `involvedMaker`: Filter by artist name
  - `type`: Filter by type (e.g., "painting", "drawing")
  - `material`: Filter by material
  - `technique`: Filter by technique
  - `dating.period`: Filter by time period
  - `imgonly`: Boolean to include only items with images
  - `ps`: Results per page (max 100)
  - `p`: Page number
  - `s`: Sort order (relevance, objecttype, chronologic, achronologic, artist, artistdesc)

- **Example Request**:
  ```bash
  curl -H "Accept: application/json" \
       "https://www.rijksmuseum.nl/api/en/collection?key=YOUR_API_KEY&q=rembrandt&imgonly=true&ps=5"
  ```

- **Example Response**:
  ```json
  {
    "elapsedMilliseconds": 120,
    "count": 1445,
    "artObjects": [
      {
        "links": {
          "self": "http://www.rijksmuseum.nl/api/en/collection/SK-C-5",
          "web": "http://www.rijksmuseum.nl/en/collection/SK-C-5"
        },
        "id": "en-SK-C-5",
        "objectNumber": "SK-C-5",
        "title": "The Night Watch",
        "hasImage": true,
        "principalOrFirstMaker": "Rembrandt van Rijn",
        "longTitle": "The Night Watch, Rembrandt van Rijn, 1642",
        "showImage": true,
        "permitDownload": true,
        "webImage": {
          "guid": "aa08df9c-0af9-4195-b31b-f578fbe0a4c9",
          "offsetPercentageX": 0,
          "offsetPercentageY": 0,
          "width": 2034,
          "height": 1800,
          "url": "https://lh3.googleusercontent.com/..."
        },
        "headerImage": {
          "guid": "29a2a516-f1d2-4713-9cbd-7a880a2e8b2e",
          "offsetPercentageX": 0,
          "offsetPercentageY": 0,
          "width": 460,
          "height": 407,
          "url": "https://lh3.googleusercontent.com/..."
        }
      }
      // ... more items
    ]
  }
  ```

### Get Artwork Details
- **Endpoint**: `https://www.rijksmuseum.nl/api/en/collection/{objectNumber}`
- **Method**: GET
- **Parameters**: `objectNumber` (from search results)

### Image Access
- **Base URL**: Available in the `webImage.url` or `headerImage.url` fields
- **Image Sizes Available**: Multiple sizes available (check `width` and `height`)
- **Image License**: CC0 1.0 Universal (CC0 1.0)
- **Attribution Requirements**: "Rijksmuseum, Amsterdam"

## Data Quality
- **Metadata Completeness**: 4/5
  - Rich metadata
  - Well-documented
  - Some fields may be in Dutch
- **Image Quality**: 5/5
  - High-resolution images
  - Excellent color reproduction
  - Multiple sizes available
- **Search Capabilities**: Advanced
  - Multiple search parameters
  - Good filtering options
  - Supports sorting
- **Response Time**: Fast (typically < 1s)
- **Data Freshness**: Regularly updated

## Implementation Notes
- **Pros**:
  - High-quality images (CC0)
  - Good documentation
  - Stable API
  - Generous rate limits
- **Limitations**:
  - Some metadata in Dutch
  - Complex nested response structure
  - API key required
- **Special Considerations**:
  - Handle missing image cases
  - Process nested objects for display
  - Consider language preferences
- **Integration Complexity**: Medium

## Testing Results
- [ ] Search functionality works as expected
- [ ] Image URLs are accessible
- [ ] Metadata is complete and accurate
- [ ] Rate limits are reasonable
- [ ] Error handling is clear

## Example Integration Code
```typescript
interface RijksArtwork {
  id: string;
  objectNumber: string;
  title: string;
  principalOrFirstMaker: string;
  longTitle: string;
  webImage?: {
    url: string;
    width: number;
    height: number;
  };
  headerImage?: {
    url: string;
    width: number;
    height: number;
  };
  // ... other fields
}

interface RijksSearchResponse {
  elapsedMilliseconds: number;
  count: number;
  artObjects: RijksArtwork[];
  countFacets: Record<string, unknown>;
  facets: any[];
}

interface RijksArtworkDetails extends RijksArtwork {
  dating: {
    presentingDate: string;
    year: number;
  };
  materials: string[];
  techniques: string[];
  description: string;
  // ... more detailed fields
}

class RijksmuseumAPI {
  private readonly baseUrl = 'https://www.rijksmuseum.nl/api/en/collection';
  private readonly apiKey: string;
  
  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }
  
  async searchArtworks(query: string, options: {
    page?: number;
    resultsPerPage?: number;
    imgOnly?: boolean;
    sort?: 'relevance' | 'objecttype' | 'chronologic' | 'achronologic' | 'artist' | 'artistdesc';
  } = {}): Promise<RijksSearchResponse> {
    const params = new URLSearchParams({
      key: this.apiKey,
      q: query,
      imgonly: options.imgOnly ? 'true' : 'false',
      ps: (options.resultsPerPage || 10).toString(),
      p: (options.page || 1).toString(),
      s: options.sort || 'relevance',
      format: 'json'
    });
    
    const response = await fetch(`${this.baseUrl}?${params}`, {
      headers: { 'Accept': 'application/json' }
    });
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }
    
    return response.json();
  }
  
  async getArtworkDetails(objectNumber: string): Promise<RijksArtworkDetails> {
    const response = await fetch(
      `${this.baseUrl}/${objectNumber}?key=${this.apiKey}&format=json`,
      { headers: { 'Accept': 'application/json' } }
    );
    
    if (!response.ok) {
      throw new Error(`Failed to fetch artwork details: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    return data.artObject;
  }
}

// Usage
// const api = new RijksmuseumAPI('YOUR_API_KEY');
// const results = await api.searchArtworks('rembrandt', { imgOnly: true, resultsPerPage: 5 });
```

## Conclusion
The Rijksmuseum API offers excellent quality images and metadata, with particularly strong coverage of Dutch Golden Age art. Key points:
- High-quality, CC0-licensed images
- Comprehensive metadata
- Good search capabilities
- API key required but free

## Next Steps
- [ ] Register for an API key
- [ ] Test with various search queries
- [ ] Implement error handling for rate limits
- [ ] Create data transformation layer for consistent response format
- [ ] Test with different language settings
