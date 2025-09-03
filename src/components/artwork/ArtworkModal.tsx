import React from 'react';
import type { Artwork } from '../../types/artwork';
import { XMarkIcon, HeartIcon, PlusIcon, CheckIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

interface ArtworkModalProps {
  artwork: Artwork;
  isOpen: boolean;
  onClose: () => void;
  onToggleFavorite: (artwork: Artwork) => void;
  onAddToCollection: (artwork: Artwork) => void;
  isFavorited?: boolean;
  isInCollection?: boolean;
}

export const ArtworkModal: React.FC<ArtworkModalProps> = ({
  artwork,
  isOpen,
  onClose,
  onToggleFavorite,
  onAddToCollection,
  isFavorited = false,
  isInCollection = false,
}) => {
  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const formatDate = (date: string) => {
    if (!date || date === 'Unknown Date') return 'Date unknown';
    return date;
  };

  const getSourceName = (sourceApi: string) => {
    switch (sourceApi) {
      case 'met':
        return 'Metropolitan Museum of Art';
      case 'rijks':
        return 'Rijksmuseum';
      case 'aic':
        return 'Art Institute of Chicago';
      case 'harvard':
        return 'Harvard Art Museums';
      case 'va':
        return 'Victoria & Albert Museum';
      default:
        return 'Unknown Source';
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900 pr-8">
            {artwork.title}
          </h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                onToggleFavorite(artwork);
              }}
              className="p-2 text-gray-400 hover:text-red-500 transition-colors"
              title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
            >
              {isFavorited ? (
                <HeartSolidIcon className="h-6 w-6 text-red-500" />
              ) : (
                <HeartIcon className="h-6 w-6" />
              )}
            </button>
            <button
              onClick={() => {
                if (!isInCollection) {
                  onAddToCollection(artwork);
                }
              }}
              disabled={isInCollection}
              className={`p-2 transition-colors ${
                isInCollection
                  ? 'text-green-500 cursor-not-allowed'
                  : 'text-gray-400 hover:text-blue-500'
              }`}
              title={isInCollection ? 'Added to collection' : 'Add to collection'}
            >
              {isInCollection ? (
                <CheckIcon className="h-6 w-6" />
              ) : (
                <PlusIcon className="h-6 w-6" />
              )}
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
          {/* Image Section */}
          <div className="space-y-4">
            {artwork.imageUrl ? (
              <div className="relative">
                <img
                  src={artwork.imageUrl}
                  alt={artwork.title}
                  className="w-full h-auto rounded-lg shadow-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = artwork.thumbnailUrl || '/placeholder-artwork.jpg';
                  }}
                />
                {artwork.copyright && (
                  <div className="absolute bottom-2 left-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                    {artwork.copyright}
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
                <span className="text-gray-500">No image available</span>
              </div>
            )}
          </div>

          {/* Details Section */}
          <div className="space-y-6">
            {/* Basic Info */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Artwork Details</h3>
              <dl className="space-y-2">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Artist</dt>
                  <dd className="text-base text-gray-900">{artwork.artist}</dd>
                </div>
                {artwork.artistBio && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Artist Bio</dt>
                    <dd className="text-sm text-gray-700">{artwork.artistBio}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-sm font-medium text-gray-500">Date</dt>
                  <dd className="text-base text-gray-900">{formatDate(artwork.date)}</dd>
                </div>
                {artwork.medium && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Medium</dt>
                    <dd className="text-base text-gray-900">{artwork.medium}</dd>
                  </div>
                )}
                {artwork.dimensions && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Dimensions</dt>
                    <dd className="text-base text-gray-900">{artwork.dimensions}</dd>
                  </div>
                )}
                {artwork.culture && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Culture</dt>
                    <dd className="text-base text-gray-900">{artwork.culture}</dd>
                  </div>
                )}
                {artwork.department && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Department</dt>
                    <dd className="text-base text-gray-900">{artwork.department}</dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Description */}
            {artwork.description && (
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">Description</h4>
                <p className="text-sm text-gray-700 leading-relaxed">{artwork.description}</p>
              </div>
            )}

            {/* Credit Line */}
            {artwork.creditLine && (
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">Credit Line</h4>
                <p className="text-sm text-gray-700">{artwork.creditLine}</p>
              </div>
            )}

            {/* Source Info */}
            <div className="border-t pt-4">
              <h4 className="text-sm font-medium text-gray-500 mb-2">Source</h4>
              <p className="text-sm text-gray-700 mb-2">{getSourceName(artwork.sourceApi)}</p>
              {artwork.sourceUrl && (
                <a
                  href={artwork.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
                >
                  View on museum website
                  <svg className="ml-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
