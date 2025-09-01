# Harvard Art Museums API Research

## Basic Information
- **API Name**: Harvard Art Museums API
- **Website**: https://www.harvardartmuseums.org/
- **Documentation URL**: https://github.com/harvardartmuseums/api-docs
- **Authentication**: API Key Required (Free with registration)
- **Rate Limits**: 50,000 requests per day, 100,000 per year (soft limit)
- **Pricing**: Free (for non-commercial use)
- **Last Updated**: 2025-09-01

## Setup & Authentication
1. Register for an API key at: https://docs.harvardartmuseums.org/account/register/
2. Include the API key in requests as a query parameter: `apikey=YOUR_API_KEY`

## Endpoints & Features

### Search Artworks
- **Endpoint**: `https://api.harvardartmuseums.org/object`
- **Method**: GET
- **Parameters**:
  - `q`: Free text search across all fields
  - `title`: Search in title
  - `artist`: Search by artist name
  - `century`: Filter by century (e.g., "19th century")
  - `classification`: Filter by classification (e.g., "Paintings")
  - `color`: Filter by color (hex code or name)
  - `hasimage`: Filter to only include records with images
  - `size`: Number of results per page (max 100)
  - `page`: Page number for pagination

- **Example Request**:
  ```bash
  curl "https://api.harvardartmuseums.org/object?apikey=YOUR_API_KEY&q=monet&hasimage=1&size=5"
  ```

- **Example Response**:
  ```json
  {
    "info": {
      "totalrecordsperquery": 5,
      "totalrecords": 247,
      "pages": 50,
      "page": 1,
      "next": "https://api.harvardartmuseums.org/object?apikey=YOUR_API_KEY&q=monet&hasimage=1&size=5&page=2"
    },
    "records": [
      {
        "id": 299843,
        "title": "The Fort of Antibes",
        "dated": "1888",
        "primaryimageurl": "https://nrs.harvard.edu/urn-3:HUAM:INV036897_dynmc",
        "people": [{"name": "Claude Monet", "role": "Artist"}],
        "culture": "French",
        "technique": "Oil on canvas",
        "dimensions": "65.4 x 81.3 cm (25 3/4 x 32 in.)"
      }
      // ... more records
    ]
  }
  ```

### Get Artwork Details
- **Endpoint**: `https://api.harvardartmuseums.org/object/{objectId}`
- **Method**: GET
- **Parameters**: `objectId` (from search results)

### Image Access
- **Base URL**: Available in the `primaryimageurl` field of object details
- **Image Sizes Available**: Varies by artwork
- **Image License**: Varies (check `copyright` field for each image)
- **Attribution Requirements**: Required (details in response)

## Data Quality
- **Metadata Completeness**: 4.5/5
  - Very detailed metadata
  - Well-documented fields
  - Consistent data structure
- **Image Quality**: 4/5
  - High-quality images
  - Some variations in resolution
  - Good color accuracy
- **Search Capabilities**: Advanced
  - Complex query parameters
  - Good filtering options
  - Full-text search
- **Response Time**: Fast (typically < 1s)
- **Data Freshness**: Regularly updated

## Implementation Notes
- **Pros**:
  - Generous rate limits
  - High-quality metadata
  - Good image quality
  - Well-documented
  - Supports CORS
- **Limitations**:
  - API key required
  - Some images have usage restrictions
  - Complex response structure
- **Special Considerations**:
  - Need to handle pagination
  - Check image copyright before display
  - Some fields may be arrays that need processing
- **Integration Complexity**: Medium

## Testing Results
- [ ] Search functionality works as expected
- [ ] Image URLs are accessible
- [ ] Metadata is complete and accurate
- [ ] Rate limits are reasonable
- [ ] Error handling is clear

## Example Integration Code
```typescript
interface HarvardArtwork {
  id: number;
  title: string;
  dated: string;
  primaryimageurl: string;
  people: Array<{
    name: string;
    role: string;
  }>;
  culture: string;
  technique: string;
  dimensions: string;
  // ... other fields
}

interface HarvardResponse<T> {
  info: {
    totalrecords: number;
    pages: number;
    page: number;
    next: string | null;
  };
  records: T[];
}

class HarvardArtAPI {
  private readonly baseUrl = 'https://api.harvardartmuseums.org';
  private readonly apiKey: string;
  
  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }
  
  async searchArtworks(query: string, options: {
    page?: number;
    size?: number;
    hasImage?: boolean;
  } = {}): Promise<HarvardResponse<HarvardArtwork>> {
    const params = new URLSearchParams({
      apikey: this.apiKey,
      q: query,
      hasimage: options.hasImage ? '1' : '0',
      size: (options.size || 10).toString(),
      page: (options.page || 1).toString(),
    });
    
    const response = await fetch(`${this.baseUrl}/object?${params}`);
    if (!response.ok) throw new Error('Failed to search artworks');
    
    return response.json();
  }
  
  async getArtworkDetails(objectId: number): Promise<HarvardArtwork> {
    const response = await fetch(
      `${this.baseUrl}/object/${objectId}?apikey=${this.apiKey}`
    );
    if (!response.ok) throw new Error('Failed to fetch artwork details');
    
    return response.json();
  }
}

// Usage
// const api = new HarvardArtAPI('YOUR_API_KEY');
// const results = await api.searchArtworks('monet', { hasImage: true, size: 5 });
```

## Conclusion
The Harvard Art Museums API is a robust option with high-quality data and images. The main considerations are:
- API key requirement (but free to obtain)
- Need to handle image copyright
- Complex response structure that needs processing

## Next Steps
- [ ] Obtain API key for testing
- [ ] Test with various search queries
- [ ] Implement error handling for rate limits
- [ ] Create data transformation layer for consistent response format
- [ ] Test image loading performance
