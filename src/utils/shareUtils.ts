import type { Exhibition } from '../types/exhibition';

export interface ShareableExhibition {
  id: string;
  title: string;
  description: string;
  curatorNotes: string;
  theme: string;
  artworks: Array<{
    id: string;
    title: string;
    artist: string;
    date: string;
    medium: string;
    imageUrl: string;
    sourceApi: string;
    sourceUrl: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

/**
 * Generate a shareable URL for an exhibition
 */
export const generateShareableUrl = (exhibition: Exhibition): string => {
  const baseUrl = window.location.origin;
  const encodedData = encodeExhibitionForUrl(exhibition);
  return `${baseUrl}/exhibitions/shared/${encodedData}`;
};

/**
 * Create a shareable exhibition object with minimal data
 */
export const createShareableExhibition = (exhibition: Exhibition): ShareableExhibition => {
  return {
    id: exhibition.id,
    title: exhibition.title,
    description: exhibition.description || '',
    curatorNotes: exhibition.curatorNotes || '',
    theme: exhibition.theme || '',
    artworks: exhibition.artworks.map(artwork => ({
      id: artwork.id,
      title: artwork.title,
      artist: artwork.artist,
      date: artwork.date,
      medium: artwork.medium || '',
      imageUrl: artwork.imageUrl || '',
      sourceApi: artwork.sourceApi,
      sourceUrl: artwork.sourceUrl || '',
    })),
    createdAt: exhibition.createdAt.toISOString(),
    updatedAt: exhibition.updatedAt.toISOString(),
  };
};

/**
 * Encode exhibition data for URL sharing (URL-safe base64)
 */
export const encodeExhibitionForUrl = (exhibition: Exhibition): string => {
  try {
    const shareableData = createShareableExhibition(exhibition);
    const jsonString = JSON.stringify(shareableData);
    
    // Use URL-safe base64 encoding
    const encoded = btoa(encodeURIComponent(jsonString))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
    
    return encoded;
  } catch (error) {
    console.error('Failed to encode exhibition:', error);
    throw error;
  }
};

/**
 * Decode exhibition data from URL (URL-safe base64)
 */
export const decodeExhibitionFromUrl = (encodedData: string): ShareableExhibition | null => {
  try {
    // Convert URL-safe base64 back to standard base64
    let base64 = encodedData
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    
    // Add padding if needed
    while (base64.length % 4) {
      base64 += '=';
    }
    
    const decompressed = decodeURIComponent(atob(base64));
    return JSON.parse(decompressed);
  } catch (error) {
    console.error('Failed to decode exhibition data:', error);
    return null;
  }
};

/**
 * Copy exhibition URL to clipboard
 */
export const copyExhibitionUrl = async (exhibition: Exhibition): Promise<boolean> => {
  try {
    const shareUrl = generateShareableUrl(exhibition);
    await navigator.clipboard.writeText(shareUrl);
    return true;
  } catch (error) {
    console.error('Failed to copy URL to clipboard:', error);
    return false;
  }
};

/**
 * Generate social media sharing URLs
 */
export const generateSocialShareUrls = (exhibition: Exhibition) => {
  const shareUrl = generateShareableUrl(exhibition);
  const title = `Check out "${exhibition.title}" - A curated art exhibition`;
  const description = exhibition.description || 'Discover amazing artworks in this curated exhibition';
  
  return {
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(shareUrl)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
    email: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${description}\n\nView the exhibition: ${shareUrl}`)}`,
  };
};
