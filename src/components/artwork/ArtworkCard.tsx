import React from 'react';
import type { Artwork } from '../../types/artwork';
import { HeartIcon, EyeIcon, PlusIcon, CheckIcon, MinusIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';

interface ArtworkCardProps {
  artwork: Artwork;
  onSelect?: (artwork: Artwork) => void;
  onToggleFavorite?: (artwork: Artwork) => void;
  onAddToCollection?: (artwork: Artwork) => void;
  onRemoveFromCollection?: (artwork: Artwork) => void;
  isFavorited?: boolean;
  isInCollection?: boolean;
  className?: string;
}

export const ArtworkCard: React.FC<ArtworkCardProps> = ({
  artwork,
  onSelect,
  onToggleFavorite,
  onAddToCollection,
  onRemoveFromCollection,
  isFavorited = false,
  isInCollection = false,
  className = '',
}) => {
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = '/placeholder-artwork.jpg';
  };

  const handleAddToCollection = () => {
    if (onAddToCollection && !isInCollection) {
      onAddToCollection(artwork);
    }
  };

  const handleRemoveFromCollection = () => {
    if (onRemoveFromCollection && isInCollection) {
      onRemoveFromCollection(artwork);
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden ${className}`}>
      <div className="relative">
        {artwork.imageUrl ? (
          <img
            src={artwork.thumbnailUrl || artwork.imageUrl}
            alt={artwork.title}
            onError={handleImageError}
            className="w-full h-48 object-cover cursor-pointer"
            onClick={() => onSelect?.(artwork)}
          />
        ) : (
          <div 
            className="w-full h-48 bg-gray-200 flex items-center justify-center cursor-pointer"
            onClick={() => onSelect?.(artwork)}
          >
            <span className="text-gray-400 text-sm">No image available</span>
          </div>
        )}
        
        {/* Favorite button */}
        {onToggleFavorite && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(artwork);
            }}
            className="absolute top-2 right-2 p-1.5 bg-white/80 rounded-full hover:bg-white transition-colors"
          >
            {isFavorited ? (
              <HeartIconSolid className="h-5 w-5 text-red-500" />
            ) : (
              <HeartIcon className="h-5 w-5 text-gray-600" />
            )}
          </button>
        )}

        {/* Collection management buttons */}
        {isInCollection && onRemoveFromCollection ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleRemoveFromCollection();
            }}
            className="absolute bottom-2 left-2 p-1.5 rounded-full transition-all duration-200 z-10 bg-red-500 text-white hover:bg-red-600"
            title="Remove from collection"
            style={{ pointerEvents: 'auto' }}
          >
            <MinusIcon className="h-5 w-5" />
          </button>
        ) : onAddToCollection ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleAddToCollection();
            }}
            disabled={isInCollection}
            className={`absolute bottom-2 left-2 p-1.5 rounded-full transition-all duration-200 z-10 ${
              isInCollection
                ? 'bg-green-500 text-white'
                : 'bg-white/80 hover:bg-white text-gray-600'
            }`}
            title={isInCollection ? 'Added to collection' : 'Add to collection'}
            style={{ pointerEvents: 'auto' }}
          >
            {isInCollection ? (
              <CheckIcon className="h-5 w-5" />
            ) : (
              <PlusIcon className="h-5 w-5" />
            )}
          </button>
        ) : (
          <div className="absolute bottom-2 left-2 p-1.5 bg-red-500 text-white rounded-full text-xs">
            NO CALLBACK
          </div>
        )}

        {/* View details button */}
        {onSelect && (
          <button
            onClick={() => onSelect(artwork)}
            className="absolute bottom-2 right-2 p-1.5 bg-white/80 rounded-full hover:bg-white transition-colors"
          >
            <EyeIcon className="h-5 w-5 text-gray-600" />
          </button>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-medium text-gray-900 text-sm mb-1 line-clamp-2">
          {artwork.title}
        </h3>
        <p className="text-sm text-gray-600 mb-2">
          {artwork.artist}
        </p>
        <p className="text-xs text-gray-500 mb-2">
          {artwork.date}
        </p>
        
        {artwork.medium && (
          <p className="text-xs text-gray-500 mb-2 line-clamp-1">
            {artwork.medium}
          </p>
        )}

        <div className="flex items-center justify-between mt-3">
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            {artwork.sourceApi.toUpperCase()}
          </span>
          
          {artwork.copyright === 'Public Domain' && (
            <span className="text-xs text-green-600 font-medium">
              Public Domain
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
