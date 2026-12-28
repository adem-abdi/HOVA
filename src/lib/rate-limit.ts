type Bucket = { count: number; expiresAt: number };
const state = globalThis as typeof globalThis & { __hovaRateLimits?: Map<string, Bucket> };
state.__hovaRateLimits ??= new Map<string, Bucket>();

export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const buckets = state.__hovaRateLimits!;
  let bucket = buckets.get(key);
  if (!bucket || bucket.expiresAt <= now) {
    bucket = { count: 0, expiresAt: now + windowMs };
    buckets.set(key, bucket);
  }
  bucket.count += 1;
  return bucket.count <= max;
}
