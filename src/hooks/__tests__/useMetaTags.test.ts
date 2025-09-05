import React from 'react';
import { renderHook } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useMetaTags } from '../useMetaTags';
import { mockExhibition } from '../../test/mocks/exhibitionMocks';

// Mock the metaTags utility
vi.mock('../../utils/metaTags', () => ({
  updateMetaTags: vi.fn(),
  updateExhibitionMetaTags: vi.fn(),
}));

const wrapper = ({ children }: { children: React.ReactNode }) => {
  return React.createElement(BrowserRouter, null, children);
};

describe('useMetaTags', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should update meta tags for search page', () => {
    const { updateMetaTags } = require('../metaTags');
    
    renderHook(() => useMetaTags(), { wrapper });
    
    expect(updateMetaTags).toHaveBeenCalledWith({
      title: 'Search Artworks - Exhibition Curator',
      description: 'Search and discover artworks from world-renowned museums to create your virtual exhibitions.',
      path: '/'
    });
  });

  it('should update meta tags for collection page', () => {
    const { updateMetaTags } = require('../metaTags');
    
    // Mock location to be collection page
    Object.defineProperty(window, 'location', {
      value: { pathname: '/collection' },
      writable: true
    });
    
    renderHook(() => useMetaTags(), { wrapper });
    
    expect(updateMetaTags).toHaveBeenCalledWith({
      title: 'My Collection - Exhibition Curator',
      description: 'View and manage your curated collection of artworks from museums around the world.',
      path: '/collection'
    });
  });

  it('should update meta tags for exhibitions page', () => {
    const { updateMetaTags } = require('../metaTags');
    
    Object.defineProperty(window, 'location', {
      value: { pathname: '/exhibitions' },
      writable: true
    });
    
    renderHook(() => useMetaTags(), { wrapper });
    
    expect(updateMetaTags).toHaveBeenCalledWith({
      title: 'My Exhibitions - Exhibition Curator',
      description: 'Manage and view your virtual art exhibitions created from museum collections.',
      path: '/exhibitions'
    });
  });

  it('should update meta tags for analytics page', () => {
    const { updateMetaTags } = require('../metaTags');
    
    Object.defineProperty(window, 'location', {
      value: { pathname: '/analytics' },
      writable: true
    });
    
    renderHook(() => useMetaTags(), { wrapper });
    
    expect(updateMetaTags).toHaveBeenCalledWith({
      title: 'Analytics - Exhibition Curator',
      description: 'View detailed analytics and insights for your virtual art exhibitions.',
      path: '/analytics'
    });
  });

  it('should update meta tags with exhibition data when provided', () => {
    const { updateExhibitionMetaTags } = require('../metaTags');
    
    renderHook(() => useMetaTags(mockExhibition), { wrapper });
    
    expect(updateExhibitionMetaTags).toHaveBeenCalledWith(mockExhibition);
  });

  it('should update meta tags when exhibition changes', () => {
    const { updateExhibitionMetaTags } = require('../metaTags');
    
    const { rerender } = renderHook(
      ({ exhibition }) => useMetaTags(exhibition),
      { 
        wrapper,
        initialProps: { exhibition: undefined }
      }
    );
    
    // Initially should call updateMetaTags
    const { updateMetaTags } = require('../metaTags');
    expect(updateMetaTags).toHaveBeenCalled();
    
    // When exhibition is provided, should call updateExhibitionMetaTags
    rerender({ exhibition: mockExhibition });
    expect(updateExhibitionMetaTags).toHaveBeenCalledWith(mockExhibition);
  });

  it('should handle undefined exhibition gracefully', () => {
    const { updateMetaTags } = require('../metaTags');
    
    renderHook(() => useMetaTags(undefined), { wrapper });
    
    expect(updateMetaTags).toHaveBeenCalled();
  });
});
