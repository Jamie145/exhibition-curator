import React, { useState, useEffect } from 'react';
import { Header } from '../components/common/Header';
import { ExhibitionAnalytics } from '../components/exhibition/ExhibitionAnalytics';
import { ExhibitionList } from '../components/exhibition/ExhibitionList';
import { 
  ChartBarIcon,
  DocumentChartBarIcon,
  EyeIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline';
import type { Exhibition } from '../types/exhibition';
import { analyticsManager } from '../utils/analyticsUtils';

export const AnalyticsPage: React.FC = () => {
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([]);
  const [selectedExhibition, setSelectedExhibition] = useState<Exhibition | null>(null);
  const [view, setView] = useState<'summary' | 'detailed'>('summary');

  useEffect(() => {
    // Load exhibitions from localStorage
    const loadExhibitions = () => {
      try {
        const stored = localStorage.getItem('exhibitions');
        if (stored) {
          const parsedExhibitions = JSON.parse(stored).map((ex: any) => ({
            ...ex,
            createdAt: new Date(ex.createdAt),
            updatedAt: new Date(ex.updatedAt)
          }));
          setExhibitions(parsedExhibitions);
        }
      } catch (error) {
        console.error('Failed to load exhibitions:', error);
      }
    };

    loadExhibitions();
  }, []);

  const handleExportAnalytics = () => {
    const data = analyticsManager.exportAnalytics();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `exhibition-analytics-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSelectExhibition = (exhibition: Exhibition) => {
    setSelectedExhibition(exhibition);
    setView('detailed');
  };

  const handlePreviewExhibition = (exhibition: Exhibition) => {
    // Track the view
    analyticsManager.trackExhibitionView(exhibition.id);
    // You could navigate to preview page here if needed
  };

  const handleDeleteExhibition = (exhibitionId: string) => {
    // This would typically be handled by parent component
    console.log('Delete exhibition:', exhibitionId);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <ChartBarIcon className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Exhibition Analytics</h1>
                <p className="text-gray-600 mt-1">Track performance and engagement across your exhibitions</p>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={handleExportAnalytics}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
                Export Data
              </button>
              
              <div className="flex rounded-md shadow-sm">
                <button
                  onClick={() => setView('summary')}
                  className={`px-4 py-2 text-sm font-medium rounded-l-md border ${
                    view === 'summary'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <DocumentChartBarIcon className="h-4 w-4 mr-2 inline" />
                  Summary
                </button>
                <button
                  onClick={() => setView('detailed')}
                  className={`px-4 py-2 text-sm font-medium rounded-r-md border-t border-r border-b ${
                    view === 'detailed'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <EyeIcon className="h-4 w-4 mr-2 inline" />
                  Detailed
                </button>
              </div>
            </div>
          </div>
        </div>

        {view === 'summary' ? (
          <div className="space-y-8">
            {/* Overall Analytics Summary */}
            <ExhibitionAnalytics 
              exhibitions={exhibitions} 
              showSummary={true} 
            />

            {/* Exhibition List with Analytics */}
            {exhibitions.length > 0 ? (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Exhibitions</h2>
                <ExhibitionList
                  exhibitions={exhibitions}
                  onSelectExhibition={handleSelectExhibition}
                  onDeleteExhibition={handleDeleteExhibition}
                  onPreviewExhibition={handlePreviewExhibition}
                />
              </div>
            ) : (
              <div className="text-center py-12">
                <ChartBarIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No exhibitions yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Create your first exhibition to start tracking analytics.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Back to Summary Button */}
            <button
              onClick={() => {
                setView('summary');
                setSelectedExhibition(null);
              }}
              className="inline-flex items-center text-sm text-blue-600 hover:text-blue-500"
            >
              ← Back to Summary
            </button>

            {/* Exhibition Selection */}
            {!selectedExhibition && exhibitions.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Select an Exhibition</h2>
                <ExhibitionList
                  exhibitions={exhibitions}
                  onSelectExhibition={handleSelectExhibition}
                  onDeleteExhibition={handleDeleteExhibition}
                  onPreviewExhibition={handlePreviewExhibition}
                />
              </div>
            )}

            {/* Detailed Analytics for Selected Exhibition */}
            {selectedExhibition && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{selectedExhibition.title}</h2>
                    <p className="text-gray-600">{selectedExhibition.artworks.length} artworks</p>
                  </div>
                  <button
                    onClick={() => setSelectedExhibition(null)}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    Select Different Exhibition
                  </button>
                </div>

                <ExhibitionAnalytics 
                  exhibition={selectedExhibition}
                  exhibitions={exhibitions}
                />
              </div>
            )}

            {exhibitions.length === 0 && (
              <div className="text-center py-12">
                <ChartBarIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No exhibitions yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Create your first exhibition to start tracking detailed analytics.
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
