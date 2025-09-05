import React, { useState, useEffect } from 'react';
import { Header } from '../components/common/Header';
import { SearchInterface } from '../components/search/SearchInterface';
import { useMetaTags } from '../hooks/useMetaTags';
import { ArtworkGrid } from '../components/artwork/ArtworkGrid';
import { ArtworkModal } from '../components/artwork/ArtworkModal';
import type { SearchFilters, SearchResults, Artwork } from '../types/artwork';
import { apiService } from '../services/api/apiService';
import { useApi } from '../hooks/useApi';
import { useSearchHistory } from '../hooks/useSearchHistory';

export const SearchPage: React.FC = () => {
  // Initialize meta tags for search page
  useMetaTags();
  
  const [searchResults, setSearchResults] = useState<SearchResults | null>(null);
  const [collection, setCollection] = useState<Artwork[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [currentFilters, setCurrentFilters] = useState<SearchFilters | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const { searchHistory, addToHistory, clearHistory, removeFromHistory, getSearchLabel } = useSearchHistory();
  const { loading, error, execute } = useApi<SearchResults>();

  // Load favorites and collection from localStorage on mount
  useEffect(() => {
    const savedFavorites = localStorage.getItem('exhibition-curator-favorites');
    const savedCollection = localStorage.getItem('exhibition-curator-collection');
    
    if (savedFavorites) {
      setFavorites(new Set(JSON.parse(savedFavorites)));
    }
    
    if (savedCollection) {
      setCollection(JSON.parse(savedCollection));
    }
    
    setIsDataLoaded(true);
  }, []);

  // Save favorites to localStorage when changed (but not on initial load)
  useEffect(() => {
    // Only save after data has been loaded from localStorage
    if (isDataLoaded) {
      localStorage.setItem('exhibition-curator-favorites', JSON.stringify([...favorites]));
    }
  }, [favorites, isDataLoaded]);

  // Save collection to localStorage when changed (but not on initial load)
  useEffect(() => {
    // Only save after data has been loaded from localStorage
    if (isDataLoaded) {
      localStorage.setItem('exhibition-curator-collection', JSON.stringify(collection));
    }
  }, [collection, isDataLoaded]);

  const handleSearch = async (filters: SearchFilters) => {
    try {
      // Reset pagination for new search
      setCurrentPage(1);
      setCurrentFilters(filters);
      
      const results = await execute(() => apiService.searchAllAPIs(filters, 1, 20));
      setSearchResults(results);
      // Add to search history
      addToHistory(filters, results?.total);
    } catch (err) {
      console.error('Search failed:', err);
    }
  };

  const handleLoadMore = async () => {
    if (!currentFilters || !searchResults?.hasMore || loadingMore) return;
    
    try {
      setLoadingMore(true);
      const nextPage = currentPage + 1;
      
      const moreResults = await apiService.searchAllAPIs(currentFilters, nextPage, 20);
      
      // Append new artworks to existing results
      setSearchResults(prev => prev ? {
        ...prev,
        artworks: [...prev.artworks, ...moreResults.artworks],
        hasMore: moreResults.hasMore,
        page: nextPage
      } : moreResults);
      
      setCurrentPage(nextPage);
    } catch (err) {
      console.error('Load more failed:', err);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleSelectArtwork = (artwork: Artwork) => {
    setSelectedArtwork(artwork);
  };

  const handleCloseModal = () => {
    setSelectedArtwork(null);
  };

  const handleToggleFavorite = (artwork: Artwork) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(artwork.id)) {
        newFavorites.delete(artwork.id);
      } else {
        newFavorites.add(artwork.id);
        // When adding to favorites, also add to collection
        handleAddToCollection(artwork);
      }
      return newFavorites;
    });
  };

  const handleAddToCollection = (artwork: Artwork) => {
    setCollection(prev => {
      // Check if artwork is already in collection
      if (prev.some(item => item.id === artwork.id)) {
        return prev; // Don't add duplicates
      }
      const newCollection = [...prev, artwork];
      localStorage.setItem('exhibition-curator-collection', JSON.stringify(newCollection));
      return newCollection;
    });
  };

  const handleRemoveFromCollection = (artwork: Artwork) => {
    setCollection(prev => {
      const newCollection = prev.filter(item => item.id !== artwork.id);
      return newCollection;
    });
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
        {collection.length > 0 && (
          <p className="text-sm text-blue-600 mt-2">
            {collection.length} artwork{collection.length !== 1 ? 's' : ''} in your collection
          </p>
        )}
      </div>

      <div className="mb-8">
        <SearchInterface 
          onSearch={handleSearch} 
          loading={loading}
          searchHistory={[]}
          onSelectFromHistory={handleSearch}
          onRemoveFromHistory={removeFromHistory}
          onClearHistory={clearHistory}
          getSearchLabel={getSearchLabel}
        />
      </div>

      {/* Recent Searches Section */}
      {searchHistory.length > 0 && !searchResults && (
        <div className="mb-8">
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Searches</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {searchHistory.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSearch(item.filters)}
                  className="text-left p-3 bg-white rounded-md border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {getSearchLabel(item.filters)}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {item.resultCount !== undefined && `${item.resultCount} results`}
                  </div>
                </button>
              ))}
            </div>
            {searchHistory.length > 6 && (
              <button
                onClick={clearHistory}
                className="mt-3 text-sm text-gray-500 hover:text-gray-700"
              >
                Clear all recent searches
              </button>
            )}
          </div>
        </div>
      )}

      {searchResults && (
        <div className="mb-4">
          <p className="text-sm text-gray-600">
            Found {searchResults.total} artworks
            {searchResults.artworks.length < searchResults.total && 
              ` (showing ${searchResults.artworks.length} of ${searchResults.total})`}
          </p>
        </div>
      )}

      <ArtworkGrid
        artworks={searchResults?.artworks || []}
        loading={loading}
        error={error}
        onSelectArtwork={handleSelectArtwork}
        onToggleFavorite={handleToggleFavorite}
        onAddToCollection={handleAddToCollection}
        onRemoveFromCollection={handleRemoveFromCollection}
        onRetry={() => searchResults && handleSearch({ query: 'art' })}
        favoriteIds={favorites}
        collectionIds={new Set(collection.map(artwork => artwork.id))}
      />

      {/* Load More Button */}
      {searchResults && searchResults.hasMore && (
        <div className="flex justify-center mt-8">
          <button
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loadingMore ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Loading more...
              </>
            ) : (
              'Load More Results'
            )}
          </button>
        </div>
      )}

      {/* Artwork Detail Modal */}
      {selectedArtwork && (
        <ArtworkModal
          artwork={selectedArtwork}
          isOpen={!!selectedArtwork}
          onClose={handleCloseModal}
          onToggleFavorite={handleToggleFavorite}
          onAddToCollection={handleAddToCollection}
          isFavorited={favorites.has(selectedArtwork.id)}
          isInCollection={collection.some(item => item.id === selectedArtwork.id)}
        />
      )}
    </div>
  );
};
