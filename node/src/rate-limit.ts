// In-memory fixed-window limiter. State lives in this process only: every
// server instance counts on its own, and keys are never evicted.
export function makeRateLimiter({
  limit,
  windowMs,
}: {
  limit: number;
  windowMs: number;
}) {
  const hits = new Map<string, { count: number; lastReset: number }>();

  return function isRateLimited(key: string): boolean {
    if (!hits.has(key)) {
      hits.set(key, { count: 0, lastReset: Date.now() });
    }

    const entry = hits.get(key)!;

    if (Date.now() - entry.lastReset > windowMs) {
      entry.count = 0;
      entry.lastReset = Date.now();
    }

    if (entry.count >= limit) {
      return true;
    }

    entry.count++;

    return false;
  };
}
