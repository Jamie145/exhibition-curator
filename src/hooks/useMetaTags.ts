import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import type { Exhibition } from '../types/exhibition';
import { 
  generateExhibitionMetaTags, 
  generateAppMetaTags, 
  updateMetaTags, 
  updateStructuredData,
  type MetaTagsData 
} from '../utils/metaTags';

/**
 * Custom hook for managing meta tags and SEO
 */
export const useMetaTags = (exhibition?: Exhibition) => {
  const location = useLocation();

  useEffect(() => {
    let metaData: MetaTagsData;

    if (exhibition) {
      // Exhibition-specific meta tags
      metaData = generateExhibitionMetaTags(exhibition);
      updateStructuredData(exhibition);
    } else {
      // App-level meta tags based on current route
      const page = getPageFromPath(location.pathname);
      metaData = generateAppMetaTags(page);
      
      // Remove structured data for non-exhibition pages
      const existingScript = document.querySelector('script[type="application/ld+json"]');
      if (existingScript) {
        existingScript.remove();
      }
    }

    updateMetaTags(metaData);

    // Cleanup function to reset to default meta tags when component unmounts
    return () => {
      if (exhibition) {
        const defaultMetaData = generateAppMetaTags('search');
        updateMetaTags(defaultMetaData);
      }
    };
  }, [exhibition, location.pathname]);
};

/**
 * Get page type from pathname
 */
const getPageFromPath = (pathname: string): 'search' | 'collection' | 'exhibitions' | 'analytics' => {
  if (pathname.startsWith('/collection')) return 'collection';
  if (pathname.startsWith('/exhibitions')) return 'exhibitions';
  if (pathname.startsWith('/analytics')) return 'analytics';
  return 'search';
};

/**
 * Hook for updating meta tags when sharing exhibitions
 */
export const useShareMetaTags = () => {
  const updateShareMetaTags = (exhibition: Exhibition) => {
    const metaData = generateExhibitionMetaTags(exhibition);
    updateMetaTags(metaData);
    updateStructuredData(exhibition);
  };

  return { updateShareMetaTags };
};
