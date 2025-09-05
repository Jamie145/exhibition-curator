// PWA utility functions for Exhibition Curator

export interface PWAInstallPrompt {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface PWACapabilities {
  isInstallable: boolean;
  isInstalled: boolean;
  isOnline: boolean;
  hasServiceWorker: boolean;
  supportsNotifications: boolean;
  supportsBackgroundSync: boolean;
}

class PWAManager {
  private static instance: PWAManager;
  private installPrompt: PWAInstallPrompt | null = null;
  private isInstalled = false;

  private constructor() {
    this.init();
  }

  public static getInstance(): PWAManager {
    if (!PWAManager.instance) {
      PWAManager.instance = new PWAManager();
    }
    return PWAManager.instance;
  }

  private init(): void {
    // Listen for install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.installPrompt = e as any;
      this.dispatchEvent('installable', { canInstall: true });
    });

    // Listen for app installed
    window.addEventListener('appinstalled', () => {
      this.isInstalled = true;
      this.installPrompt = null;
      this.dispatchEvent('installed', { installed: true });
    });

    // Check if already installed
    this.checkIfInstalled();

    // Register service worker
    this.registerServiceWorker();

    // Listen for online/offline status
    window.addEventListener('online', () => {
      this.dispatchEvent('online', { online: true });
    });

    window.addEventListener('offline', () => {
      this.dispatchEvent('offline', { online: false });
    });
  }

  private checkIfInstalled(): void {
    // Check if running in standalone mode (installed PWA)
    if (window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true) {
      this.isInstalled = true;
    }
  }

  private async registerServiceWorker(): Promise<void> {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered:', registration);

        // Listen for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                this.dispatchEvent('updateavailable', { registration });
              }
            });
          }
        });

        // Check for updates periodically
        setInterval(() => {
          registration.update();
        }, 60000); // Check every minute

      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    }
  }

  public async installApp(): Promise<boolean> {
    if (!this.installPrompt) {
      return false;
    }

    try {
      await this.installPrompt.prompt();
      const { outcome } = await this.installPrompt.userChoice;
      
      if (outcome === 'accepted') {
        this.installPrompt = null;
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Install prompt failed:', error);
      return false;
    }
  }

  public getCapabilities(): PWACapabilities {
    return {
      isInstallable: !!this.installPrompt,
      isInstalled: this.isInstalled,
      isOnline: navigator.onLine,
      hasServiceWorker: 'serviceWorker' in navigator,
      supportsNotifications: 'Notification' in window,
      supportsBackgroundSync: 'serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype,
    };
  }

  public async requestNotificationPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      return 'denied';
    }

    if (Notification.permission === 'default') {
      return await Notification.requestPermission();
    }

    return Notification.permission;
  }

  public async scheduleBackgroundSync(tag: string): Promise<void> {
    if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
      const registration = await navigator.serviceWorker.ready;
      await (registration as any).sync.register(tag);
    }
  }

  public async updateApp(): Promise<void> {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration && registration.waiting) {
        registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        window.location.reload();
      }
    }
  }

  public async clearCache(): Promise<void> {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration && registration.active) {
        registration.active.postMessage({ type: 'CLEAN_CACHE' });
      }
    }
  }

  private dispatchEvent(type: string, detail: any): void {
    window.dispatchEvent(new CustomEvent(`pwa-${type}`, { detail }));
  }
}

// Offline storage utilities
export class OfflineStorage {
  private static readonly OFFLINE_QUEUE_KEY = 'offline-queue';
  private static readonly PENDING_EXHIBITIONS_KEY = 'pending-exhibitions';

  public static addToOfflineQueue(action: any): void {
    const queue = this.getOfflineQueue();
    queue.push({
      ...action,
      timestamp: Date.now(),
      id: crypto.randomUUID()
    });
    localStorage.setItem(this.OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  }

  public static getOfflineQueue(): any[] {
    const stored = localStorage.getItem(this.OFFLINE_QUEUE_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  public static clearOfflineQueue(): void {
    localStorage.removeItem(this.OFFLINE_QUEUE_KEY);
  }

  public static addPendingExhibition(exhibition: any): void {
    const pending = this.getPendingExhibitions();
    pending.push({
      ...exhibition,
      pendingSince: Date.now()
    });
    localStorage.setItem(this.PENDING_EXHIBITIONS_KEY, JSON.stringify(pending));
  }

  public static getPendingExhibitions(): any[] {
    const stored = localStorage.getItem(this.PENDING_EXHIBITIONS_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  public static clearPendingExhibitions(): void {
    localStorage.removeItem(this.PENDING_EXHIBITIONS_KEY);
  }
}

// Network status utilities
export class NetworkStatus {
  private static listeners: Array<(online: boolean) => void> = [];

  public static isOnline(): boolean {
    return navigator.onLine;
  }

  public static addListener(callback: (online: boolean) => void): void {
    this.listeners.push(callback);
  }

  public static removeListener(callback: (online: boolean) => void): void {
    const index = this.listeners.indexOf(callback);
    if (index > -1) {
      this.listeners.splice(index, 1);
    }
  }

  public static init(): void {
    window.addEventListener('online', () => {
      this.listeners.forEach(callback => callback(true));
    });

    window.addEventListener('offline', () => {
      this.listeners.forEach(callback => callback(false));
    });
  }

  public static async checkConnectivity(): Promise<boolean> {
    try {
      const response = await fetch('/manifest.json', {
        method: 'HEAD',
        cache: 'no-cache'
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}

// Initialize network status monitoring
NetworkStatus.init();

// Export singleton instance
export const pwaManager = PWAManager.getInstance();
