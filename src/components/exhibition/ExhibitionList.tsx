import React, { useState } from 'react';
import type { Exhibition } from '../../types/exhibition';
import { ShareExhibitionModal } from './ShareExhibitionModal';
import { PrintExhibitionModal } from './PrintExhibitionModal';
import { 
  EyeIcon, 
  PencilIcon, 
  TrashIcon,
  CalendarIcon,
  PhotoIcon,
  ShareIcon,
  PrinterIcon
} from '@heroicons/react/24/outline';

interface ExhibitionListProps {
  exhibitions: Exhibition[];
  onSelectExhibition: (exhibition: Exhibition) => void;
  onDeleteExhibition: (exhibitionId: string) => void;
  onPreviewExhibition: (exhibition: Exhibition) => void;
}

export const ExhibitionList: React.FC<ExhibitionListProps> = ({
  exhibitions,
  onSelectExhibition,
  onDeleteExhibition,
  onPreviewExhibition,
}) => {
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [selectedExhibition, setSelectedExhibition] = useState<Exhibition | null>(null);

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  };

  const handleShareExhibition = (exhibition: Exhibition) => {
    setSelectedExhibition(exhibition);
    setShareModalOpen(true);
  };

  const handlePrintExhibition = (exhibition: Exhibition) => {
    setSelectedExhibition(exhibition);
    setPrintModalOpen(true);
  };

  const handleCloseShareModal = () => {
    setShareModalOpen(false);
    setSelectedExhibition(null);
  };

  const handleClosePrintModal = () => {
    setPrintModalOpen(false);
    setSelectedExhibition(null);
  };

  if (exhibitions.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {exhibitions.map((exhibition) => (
        <div
          key={exhibition.id}
          className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
        >
          {/* Exhibition Preview Images */}
          <div className="aspect-video bg-gray-100 relative overflow-hidden">
            {exhibition.artworks.length > 0 ? (
              <div className="grid grid-cols-2 h-full">
                {exhibition.artworks.slice(0, 4).map((artwork, index) => (
                  <div
                    key={artwork.id}
                    className={`relative ${
                      exhibition.artworks.length === 1 ? 'col-span-2' : ''
                    } ${
                      exhibition.artworks.length === 3 && index === 0 ? 'col-span-2' : ''
                    }`}
                  >
                    <img
                      src={artwork.thumbnailUrl || artwork.imageUrl}
                      alt={artwork.title}
                      className="w-full h-full object-cover"
                    />
                    {exhibition.artworks.length > 4 && index === 3 && (
                      <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                        <span className="text-white font-medium">
                          +{exhibition.artworks.length - 4} more
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <PhotoIcon className="h-12 w-12 text-gray-400" />
              </div>
            )}
          </div>

          {/* Exhibition Details */}
          <div className="p-4">
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-lg font-semibold text-gray-900 truncate pr-2">
                {exhibition.title}
              </h3>
              {exhibition.isPublic && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Public
                </span>
              )}
            </div>

            {exhibition.description && (
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {exhibition.description}
              </p>
            )}

            <div className="flex items-center text-sm text-gray-500 mb-3">
              <PhotoIcon className="h-4 w-4 mr-1" />
              <span className="mr-4">{exhibition.artworks.length} artworks</span>
              <CalendarIcon className="h-4 w-4 mr-1" />
              <span>{formatDate(exhibition.updatedAt)}</span>
            </div>

            {exhibition.theme && (
              <div className="mb-3">
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {exhibition.theme}
                </span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <div className="flex space-x-2">
                <button
                  onClick={() => onPreviewExhibition(exhibition)}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <EyeIcon className="h-4 w-4 mr-1" />
                  Preview
                </button>
                
                <button
                  onClick={() => handleShareExhibition(exhibition)}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <ShareIcon className="h-4 w-4 mr-1" />
                  Share
                </button>
                
                <button
                  onClick={() => handlePrintExhibition(exhibition)}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <PrinterIcon className="h-4 w-4 mr-1" />
                  Print
                </button>
              </div>
              
              <div className="flex space-x-2">
                <button
                  onClick={() => onSelectExhibition(exhibition)}
                  className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <PencilIcon className="h-4 w-4 mr-1" />
                  Edit
                </button>
                
                <button
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete this exhibition?')) {
                      onDeleteExhibition(exhibition.id);
                    }
                  }}
                  className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  <TrashIcon className="h-4 w-4 mr-1" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
      
      {/* Share Modal */}
      {selectedExhibition && (
        <ShareExhibitionModal
          exhibition={selectedExhibition}
          isOpen={shareModalOpen}
          onClose={handleCloseShareModal}
        />
      )}

      {/* Print Modal */}
      {selectedExhibition && (
        <PrintExhibitionModal
          exhibition={selectedExhibition}
          isOpen={printModalOpen}
          onClose={handleClosePrintModal}
        />
      )}
    </div>
  );
};
