# Victoria & Albert Museum API Research

## Basic Information
- **API Name**: V&A Collections API
- **Website**: https://www.vam.ac.uk/
- **Documentation**: https://developers.vam.ac.uk/
- **Authentication**: API Key Required (Free with registration)
- **Rate Limits**: 50 requests per minute
- **Pricing**: Free for non-commercial use
- **Last Updated**: 2025-09-01

## Key Features
- Access to over 1.1 million records
- High-resolution images available
- Advanced search capabilities
- JSON-LD format for linked data

## Setup & Authentication
1. Register for an API key at: https://developers.vam.ac.uk/account/
2. Include the API key in requests as a query parameter: `key=YOUR_API_KEY`

## Implementation Notes
- **Pros**:
  - Large collection
  - High-quality metadata
  - Good image availability
  - Supports CORS
- **Limitations**:
  - API key required
  - Some complex data structures
  - Rate limiting

## Example Request
```bash
curl "https://api.vam.ac.uk/v2/objects/search?q=william+morris&page=1&page_size=2&order_sort=asc&images_exist=true&key=YOUR_API_KEY"
```

## Next Steps
- [ ] Register for an API key
- [ ] Test search functionality
- [ ] Check image quality and availability
- [ ] Review rate limits and error handling
