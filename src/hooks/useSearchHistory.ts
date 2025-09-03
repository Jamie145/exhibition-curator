import { useState, useEffect } from 'react';
import type { SearchFilters } from '../types/artwork';

interface SearchHistoryItem {
  id: string;
  filters: SearchFilters;
  timestamp: number;
  resultCount?: number;
}

export function useSearchHistory() {
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);

  // Load search history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('exhibition-curator-search-history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSearchHistory(parsed);
      } catch (error) {
        console.error('Failed to parse search history:', error);
      }
    }
  }, []);

  // Save search history to localStorage when changed
  useEffect(() => {
    localStorage.setItem('exhibition-curator-search-history', JSON.stringify(searchHistory));
  }, [searchHistory]);

  const addToHistory = (filters: SearchFilters, resultCount?: number) => {
    // Don't add empty searches to history
    if (!filters.query.trim() && !filters.artist?.trim()) {
      return;
    }

    const historyItem: SearchHistoryItem = {
      id: Date.now().toString(),
      filters: { ...filters },
      timestamp: Date.now(),
      resultCount,
    };

    setSearchHistory(prev => {
      // Remove duplicate searches (same query and artist)
      const filtered = prev.filter(item => 
        !(item.filters.query === filters.query && item.filters.artist === filters.artist)
      );
      
      // Add new item at the beginning and limit to 10 items
      return [historyItem, ...filtered].slice(0, 10);
    });
  };

  const clearHistory = () => {
    setSearchHistory([]);
  };

  const removeFromHistory = (id: string) => {
    setSearchHistory(prev => prev.filter(item => item.id !== id));
  };

  const getSearchLabel = (filters: SearchFilters): string => {
    const parts: string[] = [];
    
    if (filters.query) {
      parts.push(`"${filters.query}"`);
    }
    
    if (filters.artist) {
      parts.push(`by ${filters.artist}`);
    }
    
    if (filters.medium) {
      parts.push(`(${filters.medium})`);
    }
    
    if (filters.dateFrom && filters.dateTo) {
      parts.push(`${filters.dateFrom}-${filters.dateTo}`);
    } else if (filters.dateFrom) {
      parts.push(`from ${filters.dateFrom}`);
    } else if (filters.dateTo) {
      parts.push(`until ${filters.dateTo}`);
    }
    
    return parts.join(' ') || 'Search';
  };

  return {
    searchHistory,
    addToHistory,
    clearHistory,
    removeFromHistory,
    getSearchLabel,
  };
}
