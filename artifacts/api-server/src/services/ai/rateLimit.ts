interface RateLimiter {
  acquire(): Promise<void>;
}

export function createRateLimiter(requestsPerMinute: number): RateLimiter {
  const intervalMs = (60 / requestsPerMinute) * 1000;
  let lastCallAt = 0;
  let queue: Array<() => void> = [];
  let processing = false;

  async function processQueue(): Promise<void> {
    if (processing) return;
    processing = true;
    while (queue.length > 0) {
      const now = Date.now();
      const waitMs = Math.max(0, lastCallAt + intervalMs - now);
      if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs));
      lastCallAt = Date.now();
      const resolve = queue.shift();
      if (resolve) resolve();
    }
    processing = false;
  }

  return {
    acquire(): Promise<void> {
      return new Promise((resolve) => {
        queue.push(resolve);
        processQueue();
      });
    },
  };
}
