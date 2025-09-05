import React, { useState, useEffect, useCallback } from 'react';
import type { Exhibition, ExhibitionPreviewSettings } from '../../types/exhibition';
import { 
  XMarkIcon, 
  ChevronLeftIcon, 
  ChevronRightIcon,
  PlayIcon,
  PauseIcon,
  Cog6ToothIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

interface ExhibitionPreviewProps {
  exhibition: Exhibition;
  onClose: () => void;
  isSharedView?: boolean;
}

export const ExhibitionPreview: React.FC<ExhibitionPreviewProps> = ({
  exhibition,
  onClose,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [settings, setSettings] = useState<ExhibitionPreviewSettings>({
    autoAdvance: false,
    slideInterval: 5,
    showMetadata: true,
    fullScreen: false,
  });
  const [showSettings, setShowSettings] = useState(false);
  const [showMetadata, setShowMetadata] = useState(true);

  const currentArtwork = exhibition.artworks[currentIndex];

  // Auto-advance functionality
  useEffect(() => {
    if (!settings.autoAdvance || exhibition.artworks.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % exhibition.artworks.length);
    }, settings.slideInterval * 1000);

    return () => clearInterval(interval);
  }, [settings.autoAdvance, settings.slideInterval, exhibition.artworks.length]);

  // Keyboard navigation
  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case 'Escape':
        onClose();
        break;
      case 'ArrowLeft':
        setCurrentIndex(prev => 
          prev === 0 ? exhibition.artworks.length - 1 : prev - 1
        );
        break;
      case 'ArrowRight':
        setCurrentIndex(prev => (prev + 1) % exhibition.artworks.length);
        break;
      case ' ':
        e.preventDefault();
        setSettings(prev => ({ ...prev, autoAdvance: !prev.autoAdvance }));
        break;
      case 'i':
        setShowMetadata(prev => !prev);
        break;
    }
  }, [exhibition.artworks.length, onClose]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const goToNext = () => {
    setCurrentIndex(prev => (prev + 1) % exhibition.artworks.length);
  };

  const goToPrevious = () => {
    setCurrentIndex(prev => 
      prev === 0 ? exhibition.artworks.length - 1 : prev - 1
    );
  };

  const toggleAutoAdvance = () => {
    setSettings(prev => ({ ...prev, autoAdvance: !prev.autoAdvance }));
  };

  if (!currentArtwork) return null;

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-black bg-opacity-75 text-white">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-semibold truncate">{exhibition.title}</h1>
          <span className="text-sm text-gray-300">
            {currentIndex + 1} of {exhibition.artworks.length}
          </span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowMetadata(!showMetadata)}
            className={`p-2 rounded-lg transition-colors ${
              showMetadata ? 'bg-blue-600 text-white' : 'text-gray-300 hover:text-white hover:bg-gray-700'
            }`}
            title="Toggle artwork information (I)"
          >
            <InformationCircleIcon className="h-5 w-5" />
          </button>
          
          <button
            onClick={toggleAutoAdvance}
            className={`p-2 rounded-lg transition-colors ${
              settings.autoAdvance ? 'bg-green-600 text-white' : 'text-gray-300 hover:text-white hover:bg-gray-700'
            }`}
            title="Toggle slideshow (Space)"
          >
            {settings.autoAdvance ? (
              <PauseIcon className="h-5 w-5" />
            ) : (
              <PlayIcon className="h-5 w-5" />
            )}
          </button>
          
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
            title="Settings"
          >
            <Cog6ToothIcon className="h-5 w-5" />
          </button>
          
          <button
            onClick={onClose}
            className="p-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
            title="Close (Escape)"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="absolute top-16 right-4 bg-white rounded-lg shadow-lg p-4 z-10 w-64">
          <h3 className="text-lg font-medium text-gray-900 mb-3">Preview Settings</h3>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm text-gray-700">Auto-advance</label>
              <input
                type="checkbox"
                checked={settings.autoAdvance}
                onChange={(e) => setSettings(prev => ({ ...prev, autoAdvance: e.target.checked }))}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>
            
            <div>
              <label className="block text-sm text-gray-700 mb-1">
                Slide interval: {settings.slideInterval}s
              </label>
              <input
                type="range"
                min="2"
                max="10"
                value={settings.slideInterval}
                onChange={(e) => setSettings(prev => ({ ...prev, slideInterval: parseInt(e.target.value) }))}
                className="w-full"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <label className="text-sm text-gray-700">Show metadata</label>
              <input
                type="checkbox"
                checked={showMetadata}
                onChange={(e) => setShowMetadata(e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center relative">
        {/* Navigation Buttons */}
        {exhibition.artworks.length > 1 && (
          <>
            <button
              onClick={goToPrevious}
              className="absolute left-4 p-3 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-75 transition-all z-10"
              title="Previous artwork (←)"
            >
              <ChevronLeftIcon className="h-6 w-6" />
            </button>
            
            <button
              onClick={goToNext}
              className="absolute right-4 p-3 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-75 transition-all z-10"
              title="Next artwork (→)"
            >
              <ChevronRightIcon className="h-6 w-6" />
            </button>
          </>
        )}

        {/* Artwork Display */}
        <div className="max-w-full max-h-full flex items-center justify-center p-8">
          <img
            src={currentArtwork.imageUrl || currentArtwork.thumbnailUrl}
            alt={currentArtwork.title}
            className="max-w-full max-h-full object-contain shadow-2xl"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = currentArtwork.thumbnailUrl || '/placeholder-artwork.jpg';
            }}
          />
        </div>

        {/* Artwork Metadata */}
        {showMetadata && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-8 text-white">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-bold mb-2">{currentArtwork.title}</h2>
              <p className="text-lg text-gray-200 mb-2">{currentArtwork.artist}</p>
              {currentArtwork.date && (
                <p className="text-sm text-gray-300 mb-2">{currentArtwork.date}</p>
              )}
              {currentArtwork.medium && (
                <p className="text-sm text-gray-300 mb-2">{currentArtwork.medium}</p>
              )}
              {currentArtwork.description && (
                <p className="text-sm text-gray-300 leading-relaxed max-w-2xl">
                  {currentArtwork.description}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Progress Indicator */}
      {exhibition.artworks.length > 1 && (
        <div className="flex justify-center p-4 bg-black bg-opacity-75">
          <div className="flex space-x-2">
            {exhibition.artworks.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentIndex 
                    ? 'bg-white' 
                    : 'bg-gray-500 hover:bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Help */}
      <div className="absolute bottom-4 left-4 text-xs text-gray-400">
        <div>← → Navigate • Space Play/Pause • I Info • Esc Close</div>
      </div>
    </div>
  );
};
