# API Documentation & Rate Limits

## Museum APIs Integration

### Primary API: Metropolitan Museum of Art
**Base URL**: `https://collectionapi.metmuseum.org/public/collection/v1`

#### Endpoints Used
1. **Search Objects**
   ```
   GET /search?q={query}&hasImages=true
   ```
   - **Purpose**: Search for artworks by query
   - **Rate Limit**: No official limit, but recommended 1 request/second
   - **Response**: List of object IDs matching search criteria

2. **Object Details**
   ```
   GET /objects/{objectID}
   ```
   - **Purpose**: Get detailed information about specific artwork
   - **Rate Limit**: No official limit, but recommended 1 request/second
   - **Response**: Complete object metadata including images

#### Rate Limiting Implementation
```typescript
class RateLimiter {
  private queue: Array<() => Promise<any>> = [];
  private processing = false;
  private readonly delay = 1000; // 1 second between requests

  async add<T>(request: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const result = await request();
          resolve(result);
        } catch (error) {
          reject(error);
        }
      });
      this.process();
    });
  }

  private async process() {
    if (this.processing || this.queue.length === 0) return;
    
    this.processing = true;
    while (this.queue.length > 0) {
      const request = this.queue.shift()!;
      await request();
      await new Promise(resolve => setTimeout(resolve, this.delay));
    }
    this.processing = false;
  }
}
```

#### Error Handling
```typescript
const handleApiError = (error: any, source: 'met' | 'rijks') => {
  if (error.response?.status === 429) {
    // Rate limit exceeded
    throw new Error(`Rate limit exceeded for ${source} API. Please try again later.`);
  } else if (error.response?.status === 404) {
    // Object not found
    throw new Error(`Artwork not found in ${source} collection.`);
  } else if (error.response?.status >= 500) {
    // Server error
    throw new Error(`${source} API is temporarily unavailable. Please try again later.`);
  } else {
    // Network or other error
    throw new Error(`Failed to fetch data from ${source} API. Please check your connection.`);
  }
};
```

### Secondary API: Rijksmuseum
**Base URL**: `https://www.rijksmuseum.nl/api/nl/collection`

#### API Key Required
- **Registration**: Free at https://data.rijksmuseum.nl/object-metadata/api/
- **Usage**: Include in query parameter `key={API_KEY}`
- **Storage**: Store in environment variable `VITE_RIJKS_API_KEY`

#### Endpoints Used
1. **Search Collection**
   ```
   GET /?key={API_KEY}&q={query}&imgonly=true&format=json
   ```
   - **Rate Limit**: 10,000 requests per day
   - **Response**: Paginated list of artworks with metadata

2. **Object Details**
   ```
   GET /{object-number}?key={API_KEY}&format=json
   ```
   - **Rate Limit**: Included in daily quota
   - **Response**: Detailed object information

#### Rate Limiting Strategy
```typescript
class RijksRateLimiter {
  private requestCount = 0;
  private dailyLimit = 10000;
  private resetTime = new Date();

  constructor() {
    // Reset counter at midnight
    this.scheduleReset();
  }

  async checkLimit(): Promise<boolean> {
    if (this.requestCount >= this.dailyLimit) {
      const timeUntilReset = this.resetTime.getTime() - Date.now();
      throw new Error(`Daily API limit reached. Resets in ${Math.ceil(timeUntilReset / 1000 / 60)} minutes.`);
    }
    this.requestCount++;
    return true;
  }

  private scheduleReset() {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const timeUntilMidnight = tomorrow.getTime() - now.getTime();
    setTimeout(() => {
      this.requestCount = 0;
      this.resetTime = tomorrow;
      this.scheduleReset();
    }, timeUntilMidnight);
  }
}
```

## API Service Architecture

### Unified API Interface
```typescript
interface ApiService {
  search(query: string, filters?: SearchFilters): Promise<SearchResults>;
  getArtwork(id: string): Promise<Artwork>;
  getArtworksByIds(ids: string[]): Promise<Artwork[]>;
}

class UnifiedApiService implements ApiService {
  private metService = new MetMuseumService();
  private rijksService = new RijksmuseumService();

  async search(query: string, filters?: SearchFilters): Promise<SearchResults> {
    const [metResults, rijksResults] = await Promise.allSettled([
      this.metService.search(query, filters),
      this.rijksService.search(query, filters)
    ]);

    return this.combineResults(metResults, rijksResults);
  }

  private combineResults(metResults: any, rijksResults: any): SearchResults {
    const artworks: Artwork[] = [];
    
    if (metResults.status === 'fulfilled') {
      artworks.push(...metResults.value.artworks);
    }
    
    if (rijksResults.status === 'fulfilled') {
      artworks.push(...rijksResults.value.artworks);
    }

    return {
      artworks: this.deduplicateArtworks(artworks),
      total: artworks.length,
      hasMore: metResults.value?.hasMore || rijksResults.value?.hasMore
    };
  }
}
```

### Data Normalization
```typescript
const normalizeMetArtwork = (metObject: any): Artwork => ({
  id: `met-${metObject.objectID}`,
  title: metObject.title || 'Untitled',
  artist: metObject.artistDisplayName || 'Unknown Artist',
  date: metObject.objectDate || metObject.objectBeginDate?.toString() || '',
  medium: metObject.medium || '',
  dimensions: metObject.dimensions || '',
  culture: metObject.culture || '',
  department: metObject.department || '',
  creditLine: metObject.creditLine || '',
  imageUrl: metObject.primaryImage || metObject.primaryImageSmall || '',
  thumbnailUrl: metObject.primaryImageSmall || metObject.primaryImage || '',
  objectUrl: metObject.objectURL || '',
  source: 'met',
  sourceId: metObject.objectID.toString(),
  isPublicDomain: metObject.isPublicDomain || false,
  tags: metObject.tags?.map((tag: any) => tag.term) || [],
  description: metObject.artistDisplayBio || '',
  classification: metObject.classification || '',
  objectName: metObject.objectName || '',
  repository: 'The Metropolitan Museum of Art',
  rightsAndReproduction: metObject.rightsAndReproduction || ''
});

const normalizeRijksArtwork = (rijksObject: any): Artwork => ({
  id: `rijks-${rijksObject.objectNumber}`,
  title: rijksObject.title || 'Untitled',
  artist: rijksObject.principalOrFirstMaker || 'Unknown Artist',
  date: rijksObject.dating?.presentingDate || '',
  medium: rijksObject.physicalMedium || '',
  dimensions: rijksObject.subTitle || '',
  culture: rijksObject.productionPlaces?.join(', ') || '',
  department: rijksObject.objectTypes?.join(', ') || '',
  creditLine: rijksObject.acquisition?.creditLine || '',
  imageUrl: rijksObject.webImage?.url || '',
  thumbnailUrl: rijksObject.headerImage?.url || rijksObject.webImage?.url || '',
  objectUrl: rijksObject.links?.web || '',
  source: 'rijks',
  sourceId: rijksObject.objectNumber,
  isPublicDomain: true, // Rijksmuseum collection is CC0
  tags: rijksObject.objectTypes || [],
  description: rijksObject.plaqueDescriptionEnglish || rijksObject.label?.description || '',
  classification: rijksObject.classification?.iconClassDescription?.join(', ') || '',
  objectName: rijksObject.objectTypes?.[0] || '',
  repository: 'Rijksmuseum',
  rightsAndReproduction: 'CC0 - Public Domain'
});
```

## Caching Strategy

### Service Worker Caching
```javascript
// Cache API responses for 1 hour
const API_CACHE_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

self.addEventListener('fetch', (event) => {
  if (event.request.url.includes('collectionapi.metmuseum.org') || 
      event.request.url.includes('rijksmuseum.nl/api')) {
    
    event.respondWith(
      caches.open('api-cache-v1').then(cache => {
        return cache.match(event.request).then(cachedResponse => {
          if (cachedResponse) {
            const cachedDate = new Date(cachedResponse.headers.get('cached-date'));
            const now = new Date();
            
            if (now.getTime() - cachedDate.getTime() < API_CACHE_DURATION) {
              return cachedResponse;
            }
          }
          
          return fetch(event.request).then(response => {
            const responseClone = response.clone();
            const headers = new Headers(responseClone.headers);
            headers.set('cached-date', new Date().toISOString());
            
            const cachedResponse = new Response(responseClone.body, {
              status: responseClone.status,
              statusText: responseClone.statusText,
              headers: headers
            });
            
            cache.put(event.request, cachedResponse);
            return response;
          });
        });
      })
    );
  }
});
```

### Memory Caching
```typescript
class MemoryCache {
  private cache = new Map<string, { data: any; timestamp: number }>();
  private maxAge = 5 * 60 * 1000; // 5 minutes

  set(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  get(key: string): any | null {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() - item.timestamp > this.maxAge) {
      this.cache.delete(key);
      return null;
    }
    
    return item.data;
  }

  clear(): void {
    this.cache.clear();
  }
}
```

## Error Recovery Strategies

### Fallback Mechanisms
```typescript
class ResilientApiService {
  async searchWithFallback(query: string): Promise<SearchResults> {
    try {
      // Try primary API first
      return await this.metService.search(query);
    } catch (error) {
      console.warn('Met Museum API failed, trying Rijksmuseum:', error);
      
      try {
        // Fallback to secondary API
        return await this.rijksService.search(query);
      } catch (fallbackError) {
        console.error('Both APIs failed:', fallbackError);
        
        // Return cached results if available
        const cachedResults = this.getCachedResults(query);
        if (cachedResults) {
          return cachedResults;
        }
        
        throw new Error('All API services are currently unavailable. Please try again later.');
      }
    }
  }
}
```

### Retry Logic
```typescript
const retryWithBackoff = async <T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelay = 1000
): Promise<T> => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxRetries) throw error;
      
      const delay = baseDelay * Math.pow(2, attempt - 1);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw new Error('Max retries exceeded');
};
```

## Usage Guidelines

### Best Practices
1. **Rate Limiting**: Always respect API rate limits to avoid being blocked
2. **Caching**: Implement aggressive caching to reduce API calls
3. **Error Handling**: Provide graceful fallbacks for API failures
4. **User Feedback**: Show loading states and error messages to users
5. **Monitoring**: Track API usage and performance metrics

### Development Setup
```bash
# Environment variables
VITE_RIJKS_API_KEY=your_rijksmuseum_api_key_here
VITE_API_CACHE_DURATION=3600000
VITE_ENABLE_API_LOGGING=true
```

### Production Considerations
- Monitor API usage to stay within limits
- Implement circuit breakers for failing APIs
- Set up alerts for API errors or rate limit violations
- Consider API key rotation for security
- Use CDN for image caching to reduce bandwidth

---

*This documentation should be updated as API integrations evolve and new endpoints are added.*
