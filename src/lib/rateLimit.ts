/**
 * Each address may ask this many times in the window, so nobody who finds a model route can spend the account's credit.
 * The count lives in this server's memory; a hosted service with several servers would keep it in a shared store.
 */
export function rateLimiter(limit: number, windowMs: number) {
  const asked = new Map<string, { count: number; resetAt: number }>();
  return function allowed(request: Request, now = Date.now()) {
    const who = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
    if (asked.size > 5_000) for (const [key, entry] of asked) if (entry.resetAt <= now) asked.delete(key);
    const entry = asked.get(who);
    if (!entry || entry.resetAt <= now) {
      asked.set(who, { count: 1, resetAt: now + windowMs });
      return true;
    }
    entry.count += 1;
    return entry.count <= limit;
  };
}
