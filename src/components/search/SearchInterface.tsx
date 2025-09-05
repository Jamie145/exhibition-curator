import React, { useState } from 'react';
import { MagnifyingGlassIcon, ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';
import { SearchHistory } from './SearchHistory';
import type { SearchFilters } from '../../types/artwork';

interface SearchInterfaceProps {
  onSearch: (filters: SearchFilters) => void;
  loading?: boolean;
  searchHistory?: any[];
  onSelectFromHistory?: (filters: SearchFilters) => void;
  onRemoveFromHistory?: (id: string) => void;
  onClearHistory?: () => void;
  getSearchLabel?: (filters: SearchFilters) => string;
}

export const SearchInterface: React.FC<SearchInterfaceProps> = ({ 
  onSearch, 
  loading = false,
  searchHistory = [],
  onSelectFromHistory,
  onRemoveFromHistory,
  onClearHistory,
  getSearchLabel,
}) => {
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    hasImages: true,
  });
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filters.query.trim() || filters.artist?.trim()) {
      onSearch(filters);
    }
  };

  const handleInputChange = (field: keyof SearchFilters, value: string | boolean | number) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleDateChange = (field: 'dateFrom' | 'dateTo', value: string) => {
    const numValue = value ? parseInt(value) : undefined;
    setFilters(prev => ({ ...prev, [field]: numValue }));
  };

  const clearFilters = () => {
    setFilters({
      query: '',
      hasImages: true,
    });
  };

  const handleSelectFromHistory = (historicFilters: SearchFilters) => {
    setFilters(historicFilters);
    setShowHistory(false);
    if (onSelectFromHistory) {
      onSelectFromHistory(historicFilters);
    }
  };

  return (
    <div className="bg-white shadow-sm rounded-lg p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
            Search Artworks
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
            </div>
            <input
              id="search"
              type="text"
              value={filters.query}
              onChange={(e) => handleInputChange('query', e.target.value)}
              onFocus={() => setShowHistory(true)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Search by artist, title, or keyword..."
            />
          </div>
          
          {/* Search History Dropdown */}
          {showHistory && searchHistory.length > 0 && (
            <div className="absolute top-full left-0 right-0 z-50 mt-1 shadow-xl">
              <SearchHistory
                history={searchHistory}
                onSelectSearch={handleSelectFromHistory}
                onRemoveItem={onRemoveFromHistory || (() => {})}
                onClearHistory={onClearHistory || (() => {})}
                getSearchLabel={getSearchLabel || ((filters) => filters.query || 'Search')}
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="artist" className="block text-sm font-medium text-gray-700 mb-1">
              Artist
            </label>
            <input
              id="artist"
              type="text"
              value={filters.artist || ''}
              onChange={(e) => handleInputChange('artist', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Artist name"
            />
          </div>

          <div>
            <label htmlFor="medium" className="block text-sm font-medium text-gray-700 mb-1">
              Medium
            </label>
            <select
              id="medium"
              value={filters.medium || ''}
              onChange={(e) => handleInputChange('medium', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All mediums</option>
              <option value="Paintings">Paintings</option>
              <option value="Drawings">Drawings</option>
              <option value="Prints">Prints</option>
              <option value="Photographs">Photographs</option>
              <option value="Sculpture">Sculpture</option>
              <option value="Ceramics">Ceramics</option>
              <option value="Textiles">Textiles</option>
              <option value="Metalwork">Metalwork</option>
            </select>
          </div>

          <div>
            <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-1">
              Department
            </label>
            <select
              id="department"
              value={filters.department || ''}
              onChange={(e) => handleInputChange('department', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All departments</option>
              <option value="European Paintings">European Paintings</option>
              <option value="American Wing">American Wing</option>
              <option value="Asian Art">Asian Art</option>
              <option value="Egyptian Art">Egyptian Art</option>
              <option value="Greek and Roman Art">Greek and Roman Art</option>
              <option value="Islamic Art">Islamic Art</option>
              <option value="Modern Art">Modern Art</option>
            </select>
          </div>
        </div>

        {/* Advanced Filters Toggle */}
        <div className="border-t pt-4">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center text-sm font-medium text-gray-700 hover:text-gray-900"
          >
            {showAdvanced ? (
              <>
                <ChevronUpIcon className="h-4 w-4 mr-1" />
                Hide Advanced Filters
              </>
            ) : (
              <>
                <ChevronDownIcon className="h-4 w-4 mr-1" />
                Show Advanced Filters
              </>
            )}
          </button>
        </div>

        {/* Advanced Filters */}
        {showAdvanced && (
          <div className="space-y-4 border-t pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="dateFrom" className="block text-sm font-medium text-gray-700 mb-1">
                  Date From
                </label>
                <input
                  id="dateFrom"
                  type="number"
                  value={filters.dateFrom || ''}
                  onChange={(e) => handleDateChange('dateFrom', e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g. 1800"
                  min="1"
                  max="2024"
                />
              </div>

              <div>
                <label htmlFor="dateTo" className="block text-sm font-medium text-gray-700 mb-1">
                  Date To
                </label>
                <input
                  id="dateTo"
                  type="number"
                  value={filters.dateTo || ''}
                  onChange={(e) => handleDateChange('dateTo', e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g. 1900"
                  min="1"
                  max="2024"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={filters.hasImages}
                  onChange={(e) => handleInputChange('hasImages', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Images only</span>
              </label>

              <button
                type="button"
                onClick={clearFilters}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Clear all filters
              </button>
            </div>
          </div>
        )}

        {!showAdvanced && (
          <div className="flex items-center">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={filters.hasImages}
                onChange={(e) => handleInputChange('hasImages', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Images only</span>
            </label>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading || (!filters.query.trim() && !filters.artist?.trim())}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Searching...
              </>
            ) : (
              'Search'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
