// Simple rate limiter for API requests
export class RateLimiter {
  private requests: number[] = [];
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests: number, windowMs: number) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  async waitIfNeeded(): Promise<void> {
    const now = Date.now();
    
    // Remove requests outside the time window
    this.requests = this.requests.filter(time => now - time < this.windowMs);
    
    // If we're at the limit, wait
    if (this.requests.length >= this.maxRequests) {
      const oldestRequest = Math.min(...this.requests);
      const waitTime = this.windowMs - (now - oldestRequest) + 100; // Add 100ms buffer
      
      if (waitTime > 0) {
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
      
      // Clean up again after waiting
      const newNow = Date.now();
      this.requests = this.requests.filter(time => newNow - time < this.windowMs);
    }
    
    // Record this request
    this.requests.push(Date.now());
  }
}

// Rate limiters for different APIs
export const metMuseumLimiter = new RateLimiter(10, 1000); // 10 requests per second (conservative)
export const rijksmuseumLimiter = new RateLimiter(10, 1000); // 10 requests per second (API limit)
export const harvardLimiter = new RateLimiter(50, 60000); // 50 requests per minute
export const vaLimiter = new RateLimiter(50, 60000); // 50 requests per minute
