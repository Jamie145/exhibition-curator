import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ExhibitionPreview } from '../components/exhibition/ExhibitionPreview';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorMessage } from '../components/common/ErrorMessage';
import type { Exhibition } from '../types/exhibition';
import { decodeExhibitionFromUrl } from '../utils/shareUtils';

export const SharedExhibitionPage: React.FC = () => {
  const { encodedData } = useParams<{ encodedData: string }>();
  const [exhibition, setExhibition] = useState<Exhibition | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!encodedData) {
      setError('Invalid exhibition link');
      setLoading(false);
      return;
    }

    try {
      const shareableExhibition = decodeExhibitionFromUrl(encodedData);
      
      if (!shareableExhibition) {
        setError('Failed to load exhibition data');
        setLoading(false);
        return;
      }

      // Convert shareable exhibition back to full exhibition format
      const fullExhibition: Exhibition = {
        id: shareableExhibition.id,
        title: shareableExhibition.title,
        description: shareableExhibition.description,
        curatorNotes: shareableExhibition.curatorNotes,
        theme: shareableExhibition.theme,
        artworks: shareableExhibition.artworks.map(artwork => ({
          id: artwork.id,
          title: artwork.title,
          artist: artwork.artist,
          date: artwork.date,
          medium: artwork.medium,
          imageUrl: artwork.imageUrl,
          thumbnailUrl: artwork.imageUrl, // Use same image for thumbnail
          sourceApi: artwork.sourceApi as 'met' | 'rijks' | 'aic' | 'harvard' | 'va',
          sourceUrl: artwork.sourceUrl,
          dimensions: '', // Not included in shareable data
          description: '', // Not included in shareable data
          department: '', // Not included in shareable data
          culture: '', // Not included in shareable data
          period: '', // Not included in shareable data
          creditLine: '', // Not included in shareable data
        })),
        createdAt: new Date(shareableExhibition.createdAt),
        updatedAt: new Date(shareableExhibition.updatedAt),
      };

      setExhibition(fullExhibition);
    } catch (err) {
      console.error('Error loading shared exhibition:', err);
      setError('Failed to load exhibition. The link may be invalid or corrupted.');
    } finally {
      setLoading(false);
    }
  }, [encodedData]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner />
          <p className="mt-4 text-gray-600">Loading shared exhibition...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <ErrorMessage message={error} />
          <div className="mt-6">
            <a
              href="/"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
            >
              Explore Artworks
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (!exhibition) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Exhibition Not Found</h2>
          <p className="text-gray-600 mb-6">The shared exhibition could not be loaded.</p>
          <a
            href="/"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
          >
            Explore Artworks
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with exhibition info */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{exhibition.title}</h1>
              <p className="text-gray-600 mt-1">{exhibition.description}</p>
              <div className="flex items-center mt-2 text-sm text-gray-500">
                <span>{exhibition.artworks.length} artwork{exhibition.artworks.length !== 1 ? 's' : ''}</span>
                <span className="mx-2">•</span>
                <span>Shared exhibition</span>
              </div>
            </div>
            <div className="text-right">
              <a
                href="/"
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                Create Your Own
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Exhibition Preview */}
      <ExhibitionPreview
        exhibition={exhibition}
        onClose={() => window.history.back()}
        isSharedView={true}
      />
    </div>
  );
};
