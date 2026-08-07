// Rate limiting simple en mémoire (fenêtre glissante).
// En production, remplacer par Upstash Redis (@upstash/ratelimit)
// pour un fonctionnement correct en environnement serverless multi-instance.

const requests = new Map<string, number[]>();

export function rateLimit(identifier: string, limit = 20, windowMs = 60_000): boolean {
  const now = Date.now();
  const timestamps = (requests.get(identifier) ?? []).filter((t) => now - t < windowMs);

  if (timestamps.length >= limit) {
    requests.set(identifier, timestamps);
    return false; // limite atteinte
  }

  timestamps.push(now);
  requests.set(identifier, timestamps);
  return true;
}
