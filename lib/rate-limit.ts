const rateWindows = new Map<string, Map<string, number[]>>();

export class RateLimitError extends Error {
  statusCode = 429;

  constructor(message = "Rate limit exceeded") {
    super(message);
    this.name = "RateLimitError";
  }
}

interface RateLimitOptions {
  interval: number;
  uniqueTokenPerInterval: number;
}

export function rateLimit(options: RateLimitOptions) {
  const { interval, uniqueTokenPerInterval } = options;
  const tokenCache = new Map<string, number[]>();

  // Periodically clean up expired entries
  const cleanup = () => {
    const now = Date.now();
    for (const [token, timestamps] of tokenCache) {
      const valid = timestamps.filter((t) => now - t < interval);
      if (valid.length === 0) {
        tokenCache.delete(token);
      } else {
        tokenCache.set(token, valid);
      }
    }
  };

  return {
    async check(limit: number, token: string): Promise<void> {
      cleanup();

      if (
        tokenCache.size >= uniqueTokenPerInterval &&
        !tokenCache.has(token)
      ) {
        throw new RateLimitError();
      }

      const now = Date.now();
      const timestamps = tokenCache.get(token) ?? [];
      const valid = timestamps.filter((t) => now - t < interval);

      if (valid.length >= limit) {
        throw new RateLimitError();
      }

      valid.push(now);
      tokenCache.set(token, valid);
    },
  };
}
