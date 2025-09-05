import React, { useState, useEffect } from 'react';
import { Header } from '../components/common/Header';
import { useMetaTags } from '../hooks/useMetaTags';
import { ArtworkGrid } from '../components/artwork/ArtworkGrid';
import { ArtworkModal } from '../components/artwork/ArtworkModal';
import type { Artwork } from '../types/artwork';
import { HeartIcon, PlusIcon, MinusIcon } from '@heroicons/react/24/outline';

export const CollectionPage: React.FC = () => {
  // Initialize meta tags for collection page
  useMetaTags();
  
  const [collection, setCollection] = useState<Artwork[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
  const [activeTab, setActiveTab] = useState<'collection' | 'favorites'>('collection');

  // Load collection and favorites from localStorage
  useEffect(() => {
    const savedCollection = localStorage.getItem('exhibition-curator-collection');
    const savedFavorites = localStorage.getItem('exhibition-curator-favorites');
    
    if (savedCollection) {
      const parsed = JSON.parse(savedCollection);
      setCollection(parsed);
    }
    
    if (savedFavorites) {
      setFavorites(new Set(JSON.parse(savedFavorites)));
    }
  }, []);

  // CollectionPage is read-only - SearchPage manages localStorage saves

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

  const handleRemoveFromCollection = (artwork: Artwork) => {
    setCollection(prev => prev.filter(item => item.id !== artwork.id));
  };

  const handleAddToCollection = (artwork: Artwork) => {
    setCollection(prev => {
      if (prev.some(item => item.id === artwork.id)) {
        return prev;
      }
      return [...prev, artwork];
    });
  };

  const clearCollection = () => {
    setCollection([]);
  };

  const clearFavorites = () => {
    setFavorites(new Set());
  };

  // Get favorited artworks from collection
  const favoriteArtworks = collection.filter(artwork => favorites.has(artwork.id));

  const displayedArtworks = activeTab === 'collection' ? collection : favoriteArtworks;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          My Collection
        </h1>
        <p className="text-lg text-gray-600">
          Manage your saved artworks and favorites
        </p>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
        <h2 className="text-lg font-semibold text-blue-900 mb-3">How to Use Your Collection</h2>
        <div className="space-y-2 text-sm text-blue-800">
          <div className="flex items-start">
            <PlusIcon className="h-4 w-4 mt-0.5 mr-2 flex-shrink-0" />
            <span><strong>Add to Collection:</strong> Click the plus (+) icon on artwork cards or in the detail modal</span>
          </div>
          <div className="flex items-start">
            <HeartIcon className="h-4 w-4 mt-0.5 mr-2 flex-shrink-0" />
            <span><strong>Mark as Favorite:</strong> Click the heart icon to mark artworks as favorites</span>
          </div>
          <div className="flex items-start">
            <MinusIcon className="h-4 w-4 mt-0.5 mr-2 flex-shrink-0" />
            <span><strong>Remove Items:</strong> Use the remove button to delete artworks from your collection</span>
          </div>
          <p className="mt-3 text-blue-700">
            <strong>Note:</strong> Your collection is saved locally in your browser and will persist between sessions.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('collection')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'collection'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Collection ({collection.length})
          </button>
          <button
            onClick={() => setActiveTab('favorites')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'favorites'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Favorites ({favoriteArtworks.length})
          </button>
        </nav>
      </div>

      {/* Actions */}
      {displayedArtworks.length > 0 && (
        <div className="flex justify-between items-center mb-6">
          <p className="text-sm text-gray-600">
            {displayedArtworks.length} artwork{displayedArtworks.length !== 1 ? 's' : ''} in your {activeTab}
          </p>
          <button
            onClick={activeTab === 'collection' ? clearCollection : clearFavorites}
            className="text-sm text-red-600 hover:text-red-800"
          >
            Clear {activeTab}
          </button>
        </div>
      )}

      {/* Content */}
      {displayedArtworks.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500">
            {activeTab === 'collection' ? (
              <>
                <PlusIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No artworks in your collection</h3>
                <p className="text-gray-500 mb-4">
                  Start building your collection by searching for artworks and using these actions:
                </p>
                <div className="text-sm text-gray-600 mb-4 space-y-2">
                  <div className="flex items-center justify-center gap-2">
                    <span className="inline-flex items-center justify-center w-6 h-6 bg-gray-200 rounded-full">
                      <PlusIcon className="h-4 w-4 text-gray-600" />
                    </span>
                    <span>Click the + icon to add artworks to your collection</span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <span className="inline-flex items-center justify-center w-6 h-6 bg-red-100 rounded-full">
                      <HeartIcon className="h-4 w-4 text-red-500" />
                    </span>
                    <span>Click the heart icon to favorite (automatically adds to collection)</span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <span className="inline-flex items-center justify-center w-6 h-6 bg-red-500 rounded-full">
                      <MinusIcon className="h-4 w-4 text-white" />
                    </span>
                    <span>Click the minus icon to remove artworks from your collection</span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <HeartIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No favorite artworks</h3>
                <p className="text-gray-500 mb-4">
                  Mark artworks as favorites by clicking the heart icon on artwork cards. Favorited artworks are automatically added to your collection.
                </p>
              </>
            )}
            <a
              href="/"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
            >
              Start Searching
            </a>
          </div>
        </div>
      ) : (
        <ArtworkGrid
          artworks={displayedArtworks}
          onSelectArtwork={handleSelectArtwork}
          onToggleFavorite={handleToggleFavorite}
          onAddToCollection={handleAddToCollection}
          onRemoveFromCollection={handleRemoveFromCollection}
          favoriteIds={favorites}
          collectionIds={new Set(collection.map(artwork => artwork.id))}
        />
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
