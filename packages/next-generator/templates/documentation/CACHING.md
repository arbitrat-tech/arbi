# Caching Strategy

Caching determines how pages and data are reused across requests. The wrong strategy either serves stale content or forces unnecessary work on every visit. The right strategy keeps responses fast while matching how often each surface actually changes.

This document defines the project's Next.js caching and revalidation conventions—including static vs dynamic rendering choices, Incremental Static Regeneration, request and data caching, and any CDN or edge cache behaviour.

Until specific route decisions land:

- Prefer static rendering or ISR for content that does not need per-request freshness.
- Do not force dynamic rendering on every request without a concrete reason.
- Document each new caching decision here when it is introduced.

Contribution entry point: [CONTRIBUTING.md](../CONTRIBUTING.md). Rendering context: [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## Status

Baseline. Expand this document as route-level cache decisions land.

### Planned coverage

- Page rendering modes (static, dynamic, ISR)
- Data cache and `fetch` / request memoization conventions
- Revalidation intervals and on-demand invalidation
- Route-segment and layout cache behaviour
- CDN / edge caching assumptions

<!-- GENERATED:ADDONS:START -->
<!-- GENERATED:ADDONS:END -->
