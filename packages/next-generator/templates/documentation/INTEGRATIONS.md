# Third-Party Integrations

Single source of truth for third-party integrations in this project.

Contribution entry point: [CONTRIBUTING.md](../CONTRIBUTING.md). Isolation expectations: [ARCHITECTURE.md](./ARCHITECTURE.md).

When introducing an integration, append a new section under **Current Integrations**. When modifying one, update its existing section. Do not create separate per-integration documents unless explicitly instructed.

> Google Tag Manager and Google Analytics should use `@next/third-parties/google` when implemented.

---

## Evaluation Before Integration

Third-party services (analytics, advertising, CRM, chat widgets, social embeds, heatmaps, marketing tools, CMS, email) affect performance, privacy, accessibility, security, and layout stability.

Before adding a script or embed:

1. Confirm it is required for a real product need.
2. Determine whether it can load after the initial page experience.
3. Load it with an appropriate Next.js strategy; do not block the critical rendering path.
4. Measure impact on JavaScript cost, LCP/INP, and layout shift.
5. Document the integration in this file before deployment.

Each integration section should cover purpose, responsibilities, application touchpoints, implementation or data flow, dependencies, failure handling, and maintenance notes—including any known performance or privacy constraints.

---

## Current Integrations

Placeholder sections for common surfaces (implement only when required):

- Google Tag Manager
- Google Analytics
- Meta Pixel
- Headless CMS
- CRM
- Email providers
- External APIs

<!-- GENERATED:ADDONS:START -->
<!-- GENERATED:ADDONS:END -->
