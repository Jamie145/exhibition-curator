// Quick API test script to verify Met Museum API functionality
import { metMuseumApi } from './src/services/api/metMuseumApi.js';

async function testMetMuseumAPI() {
  console.log('🧪 Testing Met Museum API...\n');
  
  try {
    // Test 1: Basic search
    console.log('Test 1: Basic search for "van gogh"');
    const searchResults = await metMuseumApi.searchArtworks({ 
      query: 'van gogh', 
      hasImages: true 
    }, 1, 5);
    
    console.log(`✅ Found ${searchResults.total} total artworks`);
    console.log(`✅ Retrieved ${searchResults.artworks.length} artworks for page 1`);
    console.log(`✅ Has more pages: ${searchResults.hasMore}`);
    
    if (searchResults.artworks.length > 0) {
      const firstArtwork = searchResults.artworks[0];
      console.log('\nFirst artwork details:');
      console.log(`- Title: ${firstArtwork.title}`);
      console.log(`- Artist: ${firstArtwork.artist}`);
      console.log(`- Date: ${firstArtwork.date}`);
      console.log(`- Has image: ${!!firstArtwork.imageUrl}`);
      console.log(`- Source: ${firstArtwork.sourceApi}`);
    }
    
    // Test 2: Search with medium filter
    console.log('\n\nTest 2: Search for "monet" with Paintings filter');
    const filteredResults = await metMuseumApi.searchArtworks({ 
      query: 'monet', 
      medium: 'Paintings',
      hasImages: true 
    }, 1, 3);
    
    console.log(`✅ Found ${filteredResults.total} paintings by Monet`);
    console.log(`✅ Retrieved ${filteredResults.artworks.length} artworks`);
    
    console.log('\n🎉 Met Museum API tests completed successfully!');
    
  } catch (error) {
    console.error('❌ API Test failed:', error.message);
    console.error('Full error:', error);
  }
}

// Run the test
testMetMuseumAPI();
