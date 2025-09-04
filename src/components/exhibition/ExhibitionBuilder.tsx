import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import type { DropResult } from '@hello-pangea/dnd';
import type { Exhibition, ExhibitionFormData } from '../../types/exhibition';
import type { Artwork } from '../../types/artwork';
import { 
  EyeIcon, 
  TrashIcon, 
  PlusIcon,
  ArrowLeftIcon,
  CheckIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

interface ExhibitionBuilderProps {
  exhibition?: Exhibition | null;
  availableArtworks: Artwork[];
  onSave: (formData: ExhibitionFormData, artworks: Artwork[]) => void;
  onCancel: () => void;
  onPreview?: () => void;
}

export const ExhibitionBuilder: React.FC<ExhibitionBuilderProps> = ({
  exhibition,
  availableArtworks,
  onSave,
  onCancel,
  onPreview,
}) => {
  const [formData, setFormData] = useState<ExhibitionFormData>({
    title: exhibition?.title || '',
    description: exhibition?.description || '',
    curatorNotes: exhibition?.curatorNotes || '',
    theme: exhibition?.theme || '',
    isPublic: exhibition?.isPublic || false,
  });
  
  const [selectedArtworks, setSelectedArtworks] = useState<Artwork[]>(
    exhibition?.artworks || []
  );
  
  const [showArtworkSelector, setShowArtworkSelector] = useState(false);
  const [errors, setErrors] = useState<Partial<ExhibitionFormData>>({});

  const handleInputChange = (field: keyof ExhibitionFormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<ExhibitionFormData> = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (selectedArtworks.length === 0) {
      // This will be shown as a general error
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0 && selectedArtworks.length > 0;
  };

  const handleSave = () => {
    if (validateForm()) {
      onSave(formData, selectedArtworks);
    }
  };

  const handleAddArtwork = (artwork: Artwork) => {
    if (!selectedArtworks.find(a => a.id === artwork.id)) {
      setSelectedArtworks(prev => [...prev, artwork]);
    }
  };

  const handleRemoveArtwork = (artworkId: string) => {
    setSelectedArtworks(prev => prev.filter(a => a.id !== artworkId));
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(selectedArtworks);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setSelectedArtworks(items);
  };

  const availableToAdd = availableArtworks.filter(
    artwork => !selectedArtworks.find(selected => selected.id === artwork.id)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
          <button
            onClick={onCancel}
            className="mr-4 p-2 text-gray-400 hover:text-gray-600"
          >
            <ArrowLeftIcon className="h-6 w-6" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {exhibition ? 'Edit Exhibition' : 'Create New Exhibition'}
            </h1>
            <p className="text-lg text-gray-600">
              {exhibition ? 'Update your exhibition details and artwork arrangement' : 'Build your curated art exhibition'}
            </p>
          </div>
        </div>
        <div className="flex space-x-3">
          {onPreview && selectedArtworks.length > 0 && (
            <button
              onClick={onPreview}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              <EyeIcon className="h-4 w-4 mr-2" />
              Preview
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={!formData.title.trim() || selectedArtworks.length === 0}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CheckIcon className="h-4 w-4 mr-2" />
            {exhibition ? 'Update Exhibition' : 'Save Exhibition'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Exhibition Details Form */}
        <div className="lg:col-span-1">
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Exhibition Details</h2>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                  Title *
                </label>
                <input
                  id="title"
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  className={`block w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-1 ${
                    errors.title 
                      ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                      : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                  }`}
                  placeholder="Enter exhibition title"
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600">{errors.title}</p>
                )}
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  id="description"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Describe your exhibition theme and concept"
                />
              </div>

              <div>
                <label htmlFor="theme" className="block text-sm font-medium text-gray-700 mb-1">
                  Theme
                </label>
                <input
                  id="theme"
                  type="text"
                  value={formData.theme}
                  onChange={(e) => handleInputChange('theme', e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Impressionism, Modern Art, Portraits"
                />
              </div>

              <div>
                <label htmlFor="curatorNotes" className="block text-sm font-medium text-gray-700 mb-1">
                  Curator Notes
                </label>
                <textarea
                  id="curatorNotes"
                  rows={3}
                  value={formData.curatorNotes}
                  onChange={(e) => handleInputChange('curatorNotes', e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Add your curatorial insights and notes"
                />
              </div>

              <div className="flex items-center">
                <input
                  id="isPublic"
                  type="checkbox"
                  checked={formData.isPublic}
                  onChange={(e) => handleInputChange('isPublic', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="isPublic" className="ml-2 text-sm text-gray-700">
                  Make this exhibition public
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Artwork Management */}
        <div className="lg:col-span-2">
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">
                Exhibition Artworks ({selectedArtworks.length})
              </h2>
              <button
                onClick={() => setShowArtworkSelector(!showArtworkSelector)}
                className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Add Artworks
              </button>
            </div>

            {selectedArtworks.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                <PlusIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No artworks selected</h3>
                <p className="text-gray-500 mb-4">
                  Add artworks from your collection to build your exhibition
                </p>
                <button
                  onClick={() => setShowArtworkSelector(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                >
                  Select Artworks
                </button>
              </div>
            ) : (
              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="exhibition-artworks">
                  {(provided) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className="space-y-3"
                    >
                      {selectedArtworks.map((artwork, index) => (
                        <Draggable key={artwork.id} draggableId={artwork.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`flex items-center p-3 border rounded-lg ${
                                snapshot.isDragging 
                                  ? 'border-blue-300 bg-blue-50 shadow-lg' 
                                  : 'border-gray-200 bg-white hover:border-gray-300'
                              }`}
                            >
                              <div className="flex-shrink-0 mr-4">
                                <img
                                  src={artwork.thumbnailUrl || artwork.imageUrl}
                                  alt={artwork.title}
                                  className="h-16 w-16 object-cover rounded"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-medium text-gray-900 truncate">
                                  {artwork.title}
                                </h4>
                                <p className="text-sm text-gray-500 truncate">
                                  {artwork.artist}
                                </p>
                                <p className="text-xs text-gray-400">
                                  {artwork.date}
                                </p>
                              </div>
                              <div className="flex items-center space-x-2">
                                <span className="text-xs text-gray-500">
                                  #{index + 1}
                                </span>
                                <button
                                  onClick={() => handleRemoveArtwork(artwork.id)}
                                  className="p-1 text-gray-400 hover:text-red-500"
                                >
                                  <TrashIcon className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            )}

            {/* Artwork Selector */}
            {showArtworkSelector && (
              <div className="mt-6 border-t pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-md font-medium text-gray-900">
                    Available Artworks ({availableToAdd.length})
                  </h3>
                  <button
                    onClick={() => setShowArtworkSelector(false)}
                    className="p-1 text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                </div>
                
                {availableToAdd.length === 0 ? (
                  <div className="text-center py-4">
                    <p className="text-gray-500">
                      All artworks from your collection have been added to this exhibition.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-96 overflow-y-auto">
                    {availableToAdd.map((artwork) => (
                      <div
                        key={artwork.id}
                        className="relative group cursor-pointer"
                        onClick={() => handleAddArtwork(artwork)}
                      >
                        <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
                          <img
                            src={artwork.thumbnailUrl || artwork.imageUrl}
                            alt={artwork.title}
                            className="w-full h-full object-cover group-hover:opacity-75 transition-opacity"
                          />
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black bg-opacity-50">
                            <PlusIcon className="h-8 w-8 text-white" />
                          </div>
                        </div>
                        <p className="mt-2 text-xs font-medium text-gray-900 truncate">
                          {artwork.title}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {artwork.artist}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
