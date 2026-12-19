/**
 * Lightweight in-memory sliding-window rate limiter.
 *
 * NOTE: In multi-instance serverless deployments (e.g., Vercel), each lambda
 * instance maintains its own Map. This stops single-instance bursts and casual
 * abuse; for strict global limits, swap in Upstash Redis or a Postgres RPC.
 */

interface BucketEntry {
  timestamps: number[];
}

const buckets = new Map<string, BucketEntry>();
const MAX_BUCKETS = 5000;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

function pruneBuckets(now: number, maxWindowMs: number) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, entry] of buckets.entries()) {
    const active = entry.timestamps.filter((t) => now - t < maxWindowMs);
    if (active.length === 0) {
      buckets.delete(key);
    } else {
      entry.timestamps = active;
    }
  }
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  pruneBuckets(now, windowMs);

  const existing = buckets.get(key);
  const active = existing
    ? existing.timestamps.filter((t) => now - t < windowMs)
    : [];

  if (active.length >= limit) {
    const oldest = active[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((windowMs - (now - oldest)) / 1000)
    );
    buckets.set(key, { timestamps: active });
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  active.push(now);
  buckets.set(key, { timestamps: active });
  return {
    allowed: true,
    remaining: Math.max(0, limit - active.length),
    retryAfterSeconds: 0,
  };
}
