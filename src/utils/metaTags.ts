import type { Exhibition } from '../types/exhibition';

export interface MetaTagsData {
  title: string;
  description: string;
  image?: string;
  url: string;
  type: 'website' | 'article';
  siteName: string;
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  keywords?: string[];
}

/**
 * Generate meta tags data for exhibitions
 */
export const generateExhibitionMetaTags = (exhibition: Exhibition, baseUrl: string = window.location.origin): MetaTagsData => {
  const exhibitionUrl = `${baseUrl}/exhibitions/${exhibition.id}`;
  const shareUrl = `${baseUrl}/exhibitions/shared/${btoa(encodeURIComponent(JSON.stringify({
    id: exhibition.id,
    title: exhibition.title,
    description: exhibition.description,
  })))}`;

  // Get the first artwork image as the featured image
  const featuredImage = exhibition.artworks.find(artwork => artwork.imageUrl)?.imageUrl;

  // Generate description
  const description = exhibition.description || 
    `Discover ${exhibition.artworks.length} carefully curated artworks in "${exhibition.title}". ${
      exhibition.theme ? `Exploring the theme of ${exhibition.theme}.` : ''
    } Created with Exhibition Curator.`;

  // Generate keywords from exhibition data
  const keywords = [
    'art exhibition',
    'curated art',
    'virtual exhibition',
    'art collection',
    exhibition.theme,
    ...exhibition.artworks.slice(0, 3).map(artwork => artwork.artist).filter(Boolean),
    ...exhibition.artworks.slice(0, 3).map(artwork => artwork.medium).filter(Boolean),
  ].filter(Boolean) as string[];

  return {
    title: `${exhibition.title} | Exhibition Curator`,
    description: description.substring(0, 160), // Limit for SEO
    image: featuredImage,
    url: shareUrl,
    type: 'article',
    siteName: 'Exhibition Curator',
    author: 'Exhibition Curator',
    publishedTime: exhibition.createdAt.toISOString(),
    modifiedTime: exhibition.updatedAt.toISOString(),
    keywords: keywords.slice(0, 10), // Limit keywords
  };
};

/**
 * Generate meta tags data for the main application
 */
export const generateAppMetaTags = (page: 'search' | 'collection' | 'exhibitions' | 'analytics' = 'search'): MetaTagsData => {
  const baseUrl = window.location.origin;
  
  const pageData = {
    search: {
      title: 'Search Artworks | Exhibition Curator',
      description: 'Discover and search thousands of artworks from world-renowned museums. Create your own virtual art exhibitions with pieces from the Metropolitan Museum, Rijksmuseum, and more.',
      url: baseUrl,
    },
    collection: {
      title: 'My Collection | Exhibition Curator',
      description: 'View and manage your personal collection of saved artworks. Organize your favorite pieces and use them to create stunning virtual exhibitions.',
      url: `${baseUrl}/collection`,
    },
    exhibitions: {
      title: 'My Exhibitions | Exhibition Curator',
      description: 'Browse and manage your curated art exhibitions. Share your creative vision with others through beautifully organized virtual galleries.',
      url: `${baseUrl}/exhibitions`,
    },
    analytics: {
      title: 'Exhibition Analytics | Exhibition Curator',
      description: 'Track the performance of your exhibitions with detailed analytics. See views, shares, and engagement metrics for your curated collections.',
      url: `${baseUrl}/analytics`,
    },
  };

  const data = pageData[page];

  return {
    title: data.title,
    description: data.description,
    url: data.url,
    type: 'website',
    siteName: 'Exhibition Curator',
    keywords: [
      'art exhibition',
      'virtual gallery',
      'museum artworks',
      'art curation',
      'digital art collection',
      'art discovery',
      'exhibition creator',
      'art sharing',
    ],
  };
};

/**
 * Update document meta tags
 */
export const updateMetaTags = (metaData: MetaTagsData): void => {
  // Update document title
  document.title = metaData.title;

  // Helper function to update or create meta tag
  const updateMetaTag = (property: string, content: string, isProperty = true) => {
    const selector = isProperty ? `meta[property="${property}"]` : `meta[name="${property}"]`;
    let tag = document.querySelector(selector) as HTMLMetaElement;
    
    if (!tag) {
      tag = document.createElement('meta');
      if (isProperty) {
        tag.setAttribute('property', property);
      } else {
        tag.setAttribute('name', property);
      }
      document.head.appendChild(tag);
    }
    
    tag.setAttribute('content', content);
  };

  // Basic meta tags
  updateMetaTag('description', metaData.description, false);
  if (metaData.keywords) {
    updateMetaTag('keywords', metaData.keywords.join(', '), false);
  }
  updateMetaTag('author', metaData.author || 'Exhibition Curator', false);

  // Open Graph tags
  updateMetaTag('og:title', metaData.title);
  updateMetaTag('og:description', metaData.description);
  updateMetaTag('og:url', metaData.url);
  updateMetaTag('og:type', metaData.type);
  updateMetaTag('og:site_name', metaData.siteName);
  
  if (metaData.image) {
    updateMetaTag('og:image', metaData.image);
    updateMetaTag('og:image:alt', `Featured artwork from ${metaData.title}`);
  }

  if (metaData.publishedTime) {
    updateMetaTag('article:published_time', metaData.publishedTime);
  }
  
  if (metaData.modifiedTime) {
    updateMetaTag('article:modified_time', metaData.modifiedTime);
  }

  // Twitter Card tags
  updateMetaTag('twitter:card', metaData.image ? 'summary_large_image' : 'summary', false);
  updateMetaTag('twitter:title', metaData.title, false);
  updateMetaTag('twitter:description', metaData.description, false);
  
  if (metaData.image) {
    updateMetaTag('twitter:image', metaData.image, false);
    updateMetaTag('twitter:image:alt', `Featured artwork from ${metaData.title}`, false);
  }

  // Additional SEO tags
  updateMetaTag('robots', 'index, follow', false);
  updateMetaTag('viewport', 'width=device-width, initial-scale=1.0', false);
  updateMetaTag('theme-color', '#3B82F6', false); // Blue theme color
};

/**
 * Generate structured data (JSON-LD) for exhibitions
 */
export const generateStructuredData = (exhibition: Exhibition): string => {
  const baseUrl = window.location.origin;
  const exhibitionUrl = `${baseUrl}/exhibitions/${exhibition.id}`;
  
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ExhibitionEvent",
    "name": exhibition.title,
    "description": exhibition.description || `A curated art exhibition featuring ${exhibition.artworks.length} artworks`,
    "url": exhibitionUrl,
    "startDate": exhibition.createdAt.toISOString(),
    "endDate": exhibition.updatedAt.toISOString(),
    "eventStatus": "https://schema.org/EventScheduled",
    "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
    "location": {
      "@type": "VirtualLocation",
      "url": exhibitionUrl,
      "name": "Exhibition Curator Virtual Gallery"
    },
    "organizer": {
      "@type": "Organization",
      "name": "Exhibition Curator",
      "url": baseUrl
    },
    "workFeatured": exhibition.artworks.slice(0, 5).map(artwork => ({
      "@type": "CreativeWork",
      "name": artwork.title,
      "creator": {
        "@type": "Person",
        "name": artwork.artist || "Unknown Artist"
      },
      "dateCreated": artwork.date,
      "material": artwork.medium,
      "image": artwork.imageUrl,
      "url": artwork.sourceUrl
    })),
    "image": exhibition.artworks.find(artwork => artwork.imageUrl)?.imageUrl,
    "keywords": [
      exhibition.theme,
      ...exhibition.artworks.slice(0, 3).map(artwork => artwork.artist),
      ...exhibition.artworks.slice(0, 3).map(artwork => artwork.medium)
    ].filter(Boolean).join(', ')
  };

  return JSON.stringify(structuredData);
};

/**
 * Update structured data in the document
 */
export const updateStructuredData = (exhibition: Exhibition): void => {
  // Remove existing structured data
  const existingScript = document.querySelector('script[type="application/ld+json"]');
  if (existingScript) {
    existingScript.remove();
  }

  // Add new structured data
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = generateStructuredData(exhibition);
  document.head.appendChild(script);
};
