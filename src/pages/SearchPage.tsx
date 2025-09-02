import React, { useState } from 'react';
import { SearchInterface } from '../components/search/SearchInterface';
import { ArtworkGrid } from '../components/artwork/ArtworkGrid';
import type { SearchFilters, SearchResults } from '../types/artwork';
import { apiService } from '../services/api/apiService';
import { useApi } from '../hooks/useApi';

export const SearchPage: React.FC = () => {
  const [searchResults, setSearchResults] = useState<SearchResults | null>(null);
  const { loading, error, execute } = useApi<SearchResults>();

  const handleSearch = async (filters: SearchFilters) => {
    try {
      const results = await execute(() => apiService.searchAllAPIs(filters));
      setSearchResults(results);
    } catch (err) {
      console.error('Search failed:', err);
    }
  };

  const handleSelectArtwork = (artwork: any) => {
    // TODO: Implement artwork detail modal or navigation
    console.log('Selected artwork:', artwork);
  };

  const handleToggleFavorite = (artwork: any) => {
    // TODO: Implement favorite functionality
    console.log('Toggle favorite:', artwork);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Discover Art
        </h1>
        <p className="text-lg text-gray-600">
          Search through collections from world-renowned museums
        </p>
      </div>

      <div className="mb-8">
        <SearchInterface onSearch={handleSearch} loading={loading} />
      </div>

      {searchResults && (
        <div className="mb-4">
          <p className="text-sm text-gray-600">
            Found {searchResults.total} artworks
            {searchResults.hasMore && ' (showing first 20)'}
          </p>
        </div>
      )}

      <ArtworkGrid
        artworks={searchResults?.artworks || []}
        loading={loading}
        error={error}
        onSelectArtwork={handleSelectArtwork}
        onToggleFavorite={handleToggleFavorite}
        onRetry={() => searchResults && handleSearch({ query: 'art' })}
      />
    </div>
  );
};
