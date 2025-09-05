import React from 'react';
import { ClockIcon, XMarkIcon } from '@heroicons/react/24/outline';
import type { SearchFilters } from '../../types/artwork';

interface SearchHistoryItem {
  id: string;
  filters: SearchFilters;
  timestamp: number;
  resultCount?: number;
}

interface SearchHistoryProps {
  history: SearchHistoryItem[];
  onSelectSearch: (filters: SearchFilters) => void;
  onRemoveItem: (id: string) => void;
  onClearHistory: () => void;
  getSearchLabel: (filters: SearchFilters) => string;
}

export const SearchHistory: React.FC<SearchHistoryProps> = ({
  history,
  onSelectSearch,
  onRemoveItem,
  onClearHistory,
  getSearchLabel,
}) => {
  if (history.length === 0) {
    return (
      <div className="text-center py-4 text-gray-500 text-sm">
        No recent searches
      </div>
    );
  }

  const formatTimestamp = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <div className="bg-white border border-gray-300 rounded-lg shadow-lg ring-1 ring-black ring-opacity-5">
      <div className="flex items-center justify-between p-3 border-b border-gray-200 bg-gray-50 rounded-t-lg">
        <div className="flex items-center">
          <ClockIcon className="h-4 w-4 text-gray-500 mr-2" />
          <span className="text-sm font-semibold text-gray-800">Recent Searches</span>
        </div>
        <button
          onClick={onClearHistory}
          className="text-xs text-gray-600 hover:text-gray-800 font-medium"
        >
          Clear all
        </button>
      </div>
      
      <div className="max-h-64 overflow-y-auto">
        {history.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between p-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
          >
            <button
              onClick={() => onSelectSearch(item.filters)}
              className="flex-1 text-left"
            >
              <div className="text-sm text-gray-900 truncate">
                {getSearchLabel(item.filters)}
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-gray-500">
                  {formatTimestamp(item.timestamp)}
                </span>
                {item.resultCount !== undefined && (
                  <span className="text-xs text-gray-500">
                    {item.resultCount} results
                  </span>
                )}
              </div>
            </button>
            
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemoveItem(item.id);
              }}
              className="ml-2 p-1 text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
