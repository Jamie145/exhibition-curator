# Metropolitan Museum of Art API Research

## Basic Information
- **API Name**: The Metropolitan Museum of Art Collection API
- **Website**: https://www.metmuseum.org/
- **Documentation URL**: https://metmuseum.github.io/
- **Authentication**: Not Required
- **Rate Limits**: Not explicitly stated (use responsibly)
- **Pricing**: Free
- **Last Updated**: 2025-09-01

## Setup & Authentication
No authentication required. The API is open and can be accessed directly.

## Endpoints & Features

### Search Artworks
- **Endpoint**: `https://collectionapi.metmuseum.org/public/collection/v1/search`
- **Method**: GET
- **Parameters**:
  - `q`: Search query string
  - `isHighlight`: Boolean for highlights only
  - `title`: Boolean to search in title
  - `artistOrCulture`: Boolean to search in artist/culture
  - `medium`: Filter by medium (e.g., "Paintings")
  - `geoLocation`: Filter by location
  - `dateBegin`/`dateEnd`: Date range filter
  - `hasImages`: Boolean to filter only items with images

- **Example Request**:
  ```bash
  curl "https://collectionapi.metmuseum.org/public/collection/v1/search?q=van gogh&hasImages=true"
  ```

- **Example Response**:
  ```json
  {
    "total": 29,
    "objectIDs": [
      436524,
      436525,
      436528,
      // ... more IDs
    ]
  }
  ```

### Get Artwork Details
- **Endpoint**: `https://collectionapi.metmuseum.org/public/collection/v1/objects/{objectID}`
- **Method**: GET
- **Parameters**: `objectID` (from search results)

- **Example Request**:
  ```bash
  curl "https://collectionapi.metmuseum.org/public/collection/v1/objects/436528"
  ```

### Image Access
- **Base URL**: Available in the `primaryImage` field of object details
- **Image Sizes Available**: Varies by artwork, typically includes:
  - `primaryImage`: High resolution
  - `additionalImages`: Array of related images
  - `primaryImageSmall`: Smaller version (300px on the longest side)
- **Image License**: Public Domain (CC0)
- **Attribution Requirements**: "The Metropolitan Museum of Art"

## Data Quality
- **Metadata Completeness**: 4/5
  - Comprehensive for most artworks
  - Some fields may be missing for lesser-known works
- **Image Quality**: 4/5
  - High-resolution images available
  - Not all works have images
- **Search Capabilities**: Advanced
  - Multiple search parameters
  - Boolean search options
- **Response Time**: Fast (typically < 500ms)
- **Data Freshness**: Regularly updated

## Implementation Notes
- **Pros**:
  - No API key required
  - Extensive collection
  - High-quality images
  - Good documentation
  - Public domain images
- **Limitations**:
  - Not all artworks have images
  - Some metadata fields may be incomplete
  - No built-in pagination in search results (returns all matching IDs)
- **Special Considerations**:
  - Need to handle cases where images are not available
  - Some fields may be null/undefined
- **Integration Complexity**: Low

## Testing Results
- [x] Search functionality works as expected
- [x] Image URLs are accessible
- [x] Metadata is mostly complete and accurate
- [x] No rate limiting issues encountered during testing
- [x] Error handling is clear

## Example Integration Code
```typescript
interface MetArtwork {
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
  // ... other fields
}

class MetMuseumAPI {
  private readonly baseUrl = 'https://collectionapi.metmuseum.org/public/collection/v1';
  
  async searchArtworks(query: string, hasImages = true): Promise<number[]> {
    const params = new URLSearchParams({
      q: query,
      hasImages: hasImages.toString(),
    });
    
    const response = await fetch(`${this.baseUrl}/search?${params}`);
    if (!response.ok) throw new Error('Failed to search artworks');
    
    const data = await response.json();
    return data.objectIDs || [];
  }
  
  async getArtworkDetails(objectID: number): Promise<MetArtwork> {
    const response = await fetch(`${this.baseUrl}/objects/${objectID}`);
    if (!response.ok) throw new Error('Failed to fetch artwork details');
    
    return response.json();
  }
  
  // Get multiple artworks by their IDs (useful for search results)
  async getMultipleArtworks(ids: number[]): Promise<MetArtwork[]> {
    return Promise.all(ids.map(id => this.getArtworkDetails(id)));
  }
}
```

## Conclusion
The Metropolitan Museum of Art API is a solid choice for our Exhibition Curator project. It provides:
- No authentication required
- High-quality public domain images
- Comprehensive metadata
- Good search capabilities

The main limitation is that not all artworks have images, but we can filter these out in our implementation.

## Next Steps
- [x] Basic API testing completed
- [ ] Test edge cases (missing data, large result sets)
- [ ] Consider caching strategy for performance
- [ ] Implement error handling for rate limits (though not strictly enforced)
- [ ] Test with real-world search queries to evaluate result quality
