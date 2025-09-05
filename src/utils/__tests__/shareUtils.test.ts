import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as shareUtils from '../shareUtils';
import { mockExhibition } from '../../test/mocks/exhibitionMocks';

// Mock clipboard API
Object.assign(navigator, {
  clipboard: {
    writeText: vi.fn(() => Promise.resolve()),
  },
});

describe('shareUtils', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('encodeExhibitionForUrl', () => {
    it('should encode exhibition data correctly', () => {
      const encoded = shareUtils.encodeExhibitionForUrl(mockExhibition);
      
      expect(encoded).toBeDefined();
      expect(typeof encoded).toBe('string');
      expect(encoded.length).toBeGreaterThan(0);
    });

    it('should handle exhibitions with no artworks', () => {
      const emptyExhibition = {
        ...mockExhibition,
        artworks: []
      };
      
      const encoded = shareUtils.encodeExhibitionForUrl(emptyExhibition);
      expect(encoded).toBeDefined();
    });
  });

  describe('decodeExhibitionFromUrl', () => {
    it('should decode exhibition data correctly', () => {
      const encoded = shareUtils.encodeExhibitionForUrl(mockExhibition);
      const decoded = shareUtils.decodeExhibitionFromUrl(encoded);
      
      expect(decoded).toBeDefined();
      expect(decoded?.title).toBe(mockExhibition.title);
      expect(decoded?.description).toBe(mockExhibition.description);
      expect(decoded?.artworks).toHaveLength(mockExhibition.artworks.length);
    });

    it('should return null for invalid encoded data', () => {
      const decoded = shareUtils.decodeExhibitionFromUrl('invalid-data');
      expect(decoded).toBeNull();
    });

    it('should return null for empty string', () => {
      const decoded = shareUtils.decodeExhibitionFromUrl('');
      expect(decoded).toBeNull();
    });
  });

  describe('generateShareableUrl', () => {
    it('should generate correct share URL', () => {
      const url = shareUtils.generateShareableUrl(mockExhibition);
      
      expect(url).toContain('/exhibitions/shared/');
      expect(url).toContain(window.location.origin);
    });
  });

  describe('generateSocialShareUrls', () => {
    it('should generate Facebook share URL', () => {
      const urls = shareUtils.generateSocialShareUrls(mockExhibition);
      
      expect(urls.facebook).toContain('facebook.com/sharer/sharer.php');
    });

    it('should generate Twitter share URL', () => {
      const urls = shareUtils.generateSocialShareUrls(mockExhibition);
      
      expect(urls.twitter).toContain('twitter.com/intent/tweet');
      expect(urls.twitter).toContain(encodeURIComponent(mockExhibition.title));
    });

    it('should generate LinkedIn share URL', () => {
      const urls = shareUtils.generateSocialShareUrls(mockExhibition);
      
      expect(urls.linkedin).toContain('linkedin.com/sharing/share-offsite');
    });

    it('should generate email share URL', () => {
      const urls = shareUtils.generateSocialShareUrls(mockExhibition);
      
      expect(urls.email).toContain('mailto:');
      expect(urls.email).toContain(encodeURIComponent(mockExhibition.title));
    });
  });

  describe('copyExhibitionUrl', () => {
    it('should copy URL to clipboard successfully', async () => {
      const result = await shareUtils.copyExhibitionUrl(mockExhibition);
      
      expect(result).toBe(true);
      expect(navigator.clipboard.writeText).toHaveBeenCalled();
    });

    it('should handle clipboard API failure', async () => {
      // Mock clipboard failure
      (navigator.clipboard.writeText as any).mockRejectedValue(new Error('Clipboard failed'));
      
      const result = await shareUtils.copyExhibitionUrl(mockExhibition);
      
      expect(result).toBe(false);
    });
  });

  describe('round-trip encoding/decoding', () => {
    it('should preserve exhibition data through encode/decode cycle', () => {
      const encoded = shareUtils.encodeExhibitionForUrl(mockExhibition);
      const decoded = shareUtils.decodeExhibitionFromUrl(encoded);
      
      expect(decoded).not.toBeNull();
      expect(decoded?.title).toBe(mockExhibition.title);
      expect(decoded?.description).toBe(mockExhibition.description);
      expect(decoded?.curatorNotes).toBe(mockExhibition.curatorNotes);
      expect(decoded?.theme).toBe(mockExhibition.theme);
      expect(decoded?.artworks).toHaveLength(mockExhibition.artworks.length);
      
      // Check first artwork
      if (decoded?.artworks && decoded.artworks.length > 0) {
        expect(decoded.artworks[0].id).toBe(mockExhibition.artworks[0].id);
        expect(decoded.artworks[0].title).toBe(mockExhibition.artworks[0].title);
        expect(decoded.artworks[0].artist).toBe(mockExhibition.artworks[0].artist);
      }
    });
  });
});
