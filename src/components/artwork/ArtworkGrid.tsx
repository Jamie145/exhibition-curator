import React from 'react';
import type { Artwork } from '../../types/artwork';
import { ArtworkCard } from './ArtworkCard';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { ErrorMessage } from '../common/ErrorMessage';

interface ArtworkGridProps {
  artworks: Artwork[];
  loading?: boolean;
  error?: string;
  onSelectArtwork?: (artwork: Artwork) => void;
  onToggleFavorite?: (artwork: Artwork) => void;
  onAddToCollection?: (artwork: Artwork) => void;
  onRemoveFromCollection?: (artwork: Artwork) => void;
  favoriteIds?: Set<string>;
  collectionIds?: Set<string>;
  onRetry?: () => void;
  className?: string;
}

export const ArtworkGrid: React.FC<ArtworkGridProps> = ({
  artworks,
  loading = false,
  error,
  onSelectArtwork,
  onToggleFavorite,
  onAddToCollection,
  onRemoveFromCollection,
  favoriteIds = new Set(),
  collectionIds = new Set(),
  onRetry,
  className = '',
}) => {
  if (loading) {
    return (
      <div className={`flex justify-center items-center py-12 ${className}`}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={className}>
        <ErrorMessage message={error} onRetry={onRetry} />
      </div>
    );
  }

  if (artworks.length === 0) {
    return (
      <div className={`text-center py-12 ${className}`}>
        <div className="text-gray-500">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No artworks found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your search criteria or browse different collections.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 ${className}`}>
      {artworks.map((artwork) => (
        <ArtworkCard
          key={artwork.id}
          artwork={artwork}
          onSelect={onSelectArtwork}
          onToggleFavorite={onToggleFavorite}
          onAddToCollection={onAddToCollection}
          onRemoveFromCollection={onRemoveFromCollection}
          isFavorited={favoriteIds.has(artwork.id)}
          isInCollection={collectionIds.has(artwork.id)}
        />
      ))}
    </div>
  );
};
