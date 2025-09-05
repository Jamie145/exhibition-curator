import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '../components/common/Header';
import { useMetaTags } from '../hooks/useMetaTags';
import { ExhibitionBuilder } from '../components/exhibition/ExhibitionBuilder';
import { ExhibitionList } from '../components/exhibition/ExhibitionList';
import { ExhibitionPreview } from '../components/exhibition/ExhibitionPreview';
import type { Exhibition, ExhibitionFormData } from '../types/exhibition';
import type { Artwork } from '../types/artwork';
import { PlusIcon } from '@heroicons/react/24/outline';

export const ExhibitionPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([]);
  const [collection, setCollection] = useState<Artwork[]>([]);
  const [currentExhibition, setCurrentExhibition] = useState<Exhibition | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  // Load exhibitions and collection from localStorage
  useEffect(() => {
    const savedExhibitions = localStorage.getItem('exhibition-curator-exhibitions');
    const savedCollection = localStorage.getItem('exhibition-curator-collection');
    
    if (savedExhibitions) {
      const parsed = JSON.parse(savedExhibitions);
      // Convert date strings back to Date objects
      const exhibitions = parsed.map((ex: any) => ({
        ...ex,
        createdAt: new Date(ex.createdAt),
        updatedAt: new Date(ex.updatedAt),
      }));
      setExhibitions(exhibitions);
    }
    
    if (savedCollection) {
      setCollection(JSON.parse(savedCollection));
    }
  }, []);

  // Load specific exhibition if ID is provided
  useEffect(() => {
    if (id && exhibitions.length > 0) {
      const exhibition = exhibitions.find(ex => ex.id === id);
      if (exhibition) {
        setCurrentExhibition(exhibition);
      } else {
        // Exhibition not found, redirect to list
        navigate('/exhibitions');
      }
    }
  }, [id, exhibitions, navigate]);

  const saveExhibitions = (updatedExhibitions: Exhibition[]) => {
    setExhibitions(updatedExhibitions);
    localStorage.setItem('exhibition-curator-exhibitions', JSON.stringify(updatedExhibitions));
  };

  const handleCreateExhibition = () => {
    setIsCreating(true);
    setCurrentExhibition(null);
  };

  const handleSaveExhibition = (formData: ExhibitionFormData, artworks: Artwork[]) => {
    const now = new Date();
    
    if (currentExhibition) {
      // Update existing exhibition
      const updatedExhibition: Exhibition = {
        ...currentExhibition,
        ...formData,
        artworks,
        updatedAt: now,
      };
      
      const updatedExhibitions = exhibitions.map(ex => 
        ex.id === currentExhibition.id ? updatedExhibition : ex
      );
      
      saveExhibitions(updatedExhibitions);
      setCurrentExhibition(updatedExhibition);
    } else {
      // Create new exhibition
      const newExhibition: Exhibition = {
        id: `exhibition-${Date.now()}`,
        ...formData,
        artworks,
        createdAt: now,
        updatedAt: now,
      };
      
      const updatedExhibitions = [...exhibitions, newExhibition];
      saveExhibitions(updatedExhibitions);
      setCurrentExhibition(newExhibition);
      navigate(`/exhibitions/${newExhibition.id}`);
    }
    
    setIsCreating(false);
  };

  const handleDeleteExhibition = (exhibitionId: string) => {
    const updatedExhibitions = exhibitions.filter(ex => ex.id !== exhibitionId);
    saveExhibitions(updatedExhibitions);
    
    if (currentExhibition?.id === exhibitionId) {
      setCurrentExhibition(null);
      navigate('/exhibitions');
    }
  };

  const handleSelectExhibition = (exhibition: Exhibition) => {
    setCurrentExhibition(exhibition);
    navigate(`/exhibitions/${exhibition.id}`);
  };

  const handleCancelCreate = () => {
    setIsCreating(false);
    if (!currentExhibition) {
      navigate('/exhibitions');
    }
  };

  const handlePreviewExhibition = (exhibition: Exhibition) => {
    setCurrentExhibition(exhibition);
    setIsPreviewMode(true);
  };

  const handleClosePreview = () => {
    setIsPreviewMode(false);
  };

  // Show preview mode
  if (isPreviewMode && currentExhibition) {
    return (
      <ExhibitionPreview
        exhibition={currentExhibition}
        onClose={handleClosePreview}
      />
    );
  }

  // Show exhibition builder (create or edit mode)
  if (isCreating || (currentExhibition && id)) {
    return (
      <ExhibitionBuilder
        exhibition={currentExhibition}
        availableArtworks={collection}
        onSave={handleSaveExhibition}
        onCancel={handleCancelCreate}
        onPreview={currentExhibition ? () => handlePreviewExhibition(currentExhibition) : undefined}
      />
    );
  }

  // Show exhibition list (default view)
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            My Exhibitions
          </h1>
          <p className="text-lg text-gray-600">
            Create and manage your curated art exhibitions
          </p>
        </div>
        <button
          onClick={handleCreateExhibition}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Create Exhibition
        </button>
      </div>

      {/* Instructions */}
      {exhibitions.length === 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h2 className="text-lg font-semibold text-blue-900 mb-3">Getting Started with Exhibitions</h2>
          <div className="space-y-2 text-sm text-blue-800">
            <p>Create your first exhibition by following these steps:</p>
            <ol className="list-decimal list-inside space-y-1 ml-4">
              <li>Click "Create Exhibition" to start building</li>
              <li>Add a title and description for your exhibition</li>
              <li>Select artworks from your collection to include</li>
              <li>Arrange artworks in your preferred order</li>
              <li>Save and preview your exhibition</li>
            </ol>
            <p className="mt-3 text-blue-700">
              <strong>Note:</strong> You need artworks in your collection before creating exhibitions. 
              <a href="/" className="underline hover:text-blue-900">Search for artworks</a> to get started.
            </p>
          </div>
        </div>
      )}

      {/* Exhibition List */}
      <ExhibitionList
        exhibitions={exhibitions}
        onSelectExhibition={handleSelectExhibition}
        onDeleteExhibition={handleDeleteExhibition}
        onPreviewExhibition={handlePreviewExhibition}
      />

      {/* Empty State */}
      {exhibitions.length === 0 && collection.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500">
            <PlusIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No exhibitions yet</h3>
            <p className="text-gray-500 mb-4">
              Start by building your collection, then create your first exhibition.
            </p>
            <a
              href="/"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
            >
              Start Collecting Artworks
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
