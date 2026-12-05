# Caching Strategy

Caching for this API covers response memoization, Redis (when enabled), and any CDN behaviour in front of the service. Wrong defaults either serve stale data or hammer Postgres on every request.

Until specific decisions land:

- Prefer explicit TTLs and cache keys owned by the repository or a dedicated cache helper—not controllers.
- Do not cache authenticated or user-specific payloads without a keyed invalidation plan.
- Document each new caching decision here when it is introduced.

Contribution entry point: [CONTRIBUTING.md](../CONTRIBUTING.md). Layering: [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## Status

Baseline. Expand this document as cache decisions land.

### Planned coverage

- In-process vs Redis caches
- Cache key naming and TTL conventions
- Invalidation on writes / migrations
- Idempotency and stampede protection
- CDN / reverse-proxy assumptions (if any)

<!-- GENERATED:ADDONS:START -->
<!-- GENERATED:ADDONS:END -->
