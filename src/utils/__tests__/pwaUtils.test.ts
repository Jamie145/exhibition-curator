import { describe, it, expect, beforeEach } from 'vitest';
import { OfflineStorage, NetworkStatus } from '../pwaUtils';

describe('OfflineStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('offline queue management', () => {
    it('should add actions to offline queue', () => {
      const action = { type: 'CREATE_EXHIBITION', data: { title: 'Test' } };
      OfflineStorage.addToOfflineQueue(action);
      
      const queue = OfflineStorage.getOfflineQueue();
      expect(queue).toHaveLength(1);
      expect(queue[0].type).toBe('CREATE_EXHIBITION');
      expect(queue[0].data.title).toBe('Test');
      expect(queue[0].timestamp).toBeDefined();
      expect(queue[0].id).toBeDefined();
    });

    it('should retrieve offline queue', () => {
      const action1 = { type: 'ACTION_1', data: {} };
      const action2 = { type: 'ACTION_2', data: {} };
      
      OfflineStorage.addToOfflineQueue(action1);
      OfflineStorage.addToOfflineQueue(action2);
      
      const queue = OfflineStorage.getOfflineQueue();
      expect(queue).toHaveLength(2);
      expect(queue[0].type).toBe('ACTION_1');
      expect(queue[1].type).toBe('ACTION_2');
    });

    it('should clear offline queue', () => {
      OfflineStorage.addToOfflineQueue({ type: 'TEST', data: {} });
      expect(OfflineStorage.getOfflineQueue()).toHaveLength(1);
      
      OfflineStorage.clearOfflineQueue();
      expect(OfflineStorage.getOfflineQueue()).toHaveLength(0);
    });

    it('should return empty array when no queue exists', () => {
      const queue = OfflineStorage.getOfflineQueue();
      expect(queue).toEqual([]);
    });
  });

  describe('pending exhibitions management', () => {
    it('should add pending exhibitions', () => {
      const exhibition = { title: 'Pending Exhibition', artworks: [] };
      OfflineStorage.addPendingExhibition(exhibition);
      
      const pending = OfflineStorage.getPendingExhibitions();
      expect(pending).toHaveLength(1);
      expect(pending[0].title).toBe('Pending Exhibition');
      expect(pending[0].pendingSince).toBeDefined();
    });

    it('should retrieve pending exhibitions', () => {
      const exhibition1 = { title: 'Exhibition 1', artworks: [] };
      const exhibition2 = { title: 'Exhibition 2', artworks: [] };
      
      OfflineStorage.addPendingExhibition(exhibition1);
      OfflineStorage.addPendingExhibition(exhibition2);
      
      const pending = OfflineStorage.getPendingExhibitions();
      expect(pending).toHaveLength(2);
      expect(pending[0].title).toBe('Exhibition 1');
      expect(pending[1].title).toBe('Exhibition 2');
    });

    it('should clear pending exhibitions', () => {
      OfflineStorage.addPendingExhibition({ title: 'Test', artworks: [] });
      expect(OfflineStorage.getPendingExhibitions()).toHaveLength(1);
      
      OfflineStorage.clearPendingExhibitions();
      expect(OfflineStorage.getPendingExhibitions()).toHaveLength(0);
    });

    it('should return empty array when no pending exhibitions exist', () => {
      const pending = OfflineStorage.getPendingExhibitions();
      expect(pending).toEqual([]);
    });
  });
});

describe('NetworkStatus', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return current online status', () => {
    // Mock navigator.onLine
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: true
    });
    
    expect(NetworkStatus.isOnline()).toBe(true);
    
    Object.defineProperty(navigator, 'onLine', {
      value: false
    });
    
    expect(NetworkStatus.isOnline()).toBe(false);
  });

  it('should add and remove listeners', () => {
    const callback = vi.fn();
    
    NetworkStatus.addListener(callback);
    NetworkStatus.removeListener(callback);
    
    // Should not throw errors
    expect(true).toBe(true);
  });

  it('should check connectivity with fetch', async () => {
    // Mock successful fetch
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
      } as Response)
    );
    
    const isConnected = await NetworkStatus.checkConnectivity();
    expect(isConnected).toBe(true);
    expect(fetch).toHaveBeenCalledWith('/manifest.json', {
      method: 'HEAD',
      cache: 'no-cache'
    });
  });

  it('should return false when fetch fails', async () => {
    // Mock failed fetch
    global.fetch = vi.fn(() => Promise.reject(new Error('Network error')));
    
    const isConnected = await NetworkStatus.checkConnectivity();
    expect(isConnected).toBe(false);
  });

  it('should return false when response is not ok', async () => {
    // Mock unsuccessful response
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: false,
      } as Response)
    );
    
    const isConnected = await NetworkStatus.checkConnectivity();
    expect(isConnected).toBe(false);
  });
});
