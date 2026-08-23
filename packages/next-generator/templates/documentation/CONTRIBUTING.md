# Contribution Guidelines

This document is the entry point for contributors to **{{PROJECT_NAME}}**. It covers development standards, workflow, and where to find deeper technical documentation.

This repository is maintained by **[Arbitrat](https://arbitrat.org)**.

For local installation and environment setup, see [SETUP.md](./SETUP.md).

---

## Documentation Map

| Document                                                       | Scope                                                      |
| -------------------------------------------------------------- | ---------------------------------------------------------- |
| [SETUP.md](./SETUP.md)                                         | Local development setup                                    |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)                 | Architecture, rendering, performance, and Core Web Vitals  |
| [docs/CACHING.md](./docs/CACHING.md)                           | Caching and revalidation strategy                          |
| [docs/THEMING.md](./docs/THEMING.md)                           | Theme provider, tokens, fonts, contrast, focus, and motion |
| [docs/INTERNATIONALIZATION.md](./docs/INTERNATIONALIZATION.md) | Locale routing, dictionaries, and localization rules       |
| [docs/SEO.md](./docs/SEO.md)                                   | Semantic HTML, accessibility, metadata, and SEO            |
| [docs/ENVIRONMENT.md](./docs/ENVIRONMENT.md)                   | Environment variable registry                              |
| [docs/INTEGRATIONS.md](./docs/INTEGRATIONS.md)                 | Third-party integration registry and loading rules         |
| [docs/CHANGELOG.md](./docs/CHANGELOG.md)                       | Version history of meaningful changes                      |

Read the relevant document before implementing work in that area. Keep those documents updated when behaviour or conventions change.

---

## Quality Indicator

Lighthouse scores (Performance, Accessibility, Best Practices, SEO) are a quality indicator, not the sole definition of application quality. Aim for **90+** in each category where practical. Do not chase a perfect score by compromising functionality, accessibility, content quality, security, maintainability, or user experience.

Prefer fixing the root cause of warnings over suppressing them. Audit production builds, not only `next dev`. Sound engineering should produce strong Lighthouse results as a consequence—not as a last-minute patch pass.

Detailed practices live in:

- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — performance and Core Web Vitals
- [docs/SEO.md](./docs/SEO.md) — accessibility and SEO
- [docs/THEMING.md](./docs/THEMING.md) — fonts, focus, contrast, motion, hydration-safe theming
- [docs/INTEGRATIONS.md](./docs/INTEGRATIONS.md) — third-party scripts and embeds
- [docs/CACHING.md](./docs/CACHING.md) — caching and revalidation

---

## Naming Conventions

- Component files: `PascalCase.tsx`
- Other code files: `camelCase.extension`
- Methods and variables: `camelCase`, except components and true constants
- Names must clearly describe purpose

---

## TypeScript

- All application code must be TypeScript (`.ts` / `.tsx`). Avoid `.js` / `.jsx` except where the framework requires it.
- Prefer interfaces for object contracts. Never use `any` unless there is no practical alternative.
- Define shared domain interfaces under `@/types`.
- Request and response contracts for APIs belong under `@/types`.
- Interfaces and types should be intentional and non-redundant.

---

## File Organization

Arrange each file in a stable order:

1. Imports
2. Constants
3. Types and interfaces
4. Utility functions
5. Main implementation (components, services, etc.)
6. Helper functions
7. Exports

Keep related logic together. Prefer App Router route groups where they clarify structure. Caching conventions are tracked in [docs/CACHING.md](./docs/CACHING.md). Project structure and architectural boundaries are defined in [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

---

## Documentation Standards (TSDoc)

Use TSDoc for exported entities instead of informal comments. Documentation must be formal, concise, and kept in sync with the implementation. Do not restate what the code already makes obvious.

Every exported entity (functions, classes, interfaces, types, components, hooks, utilities, services, enums) must include a multi-line TSDoc comment covering:

- Purpose and responsibility
- `@param` for every parameter
- `@returns` where applicable
- Important business logic or implementation details when helpful
- Side effects, assumptions, limitations, or usage constraints

---

## Change Traceability

Annotate code introduced or modified for the current task.

Single-line change:

```ts
// Added/Modified by <Author> for <Issue No.>
```

Block of changes:

```ts
// Added/Modified by <Author> for <Issue No.> — START

// ...modified code...

// Added/Modified by <Author> for <Issue No.> — END
```

Do not annotate unchanged code. Every annotation must reference the correct author and issue number.

---

## Environment Variables

- Do not create new Infisical secrets yourself. Ask an authorized administrator to create the variable and grant your token access.
- If you lack access to an existing variable, request the appropriate Infisical scope.
- Never store, share, or commit secret values. Secrets are managed exclusively through Infisical.
- When a new variable is introduced, update [docs/ENVIRONMENT.md](./docs/ENVIRONMENT.md) before deploying. Document at least the variable name and purpose.

Setup details for the local `INFISICAL_TOKEN` are in [SETUP.md](./SETUP.md).

---

## Frontend Standards

- Prefer Server Components. Use Client Components only when interactivity requires them. Keep the client boundary as small as possible—do not mark an entire page or layout as a Client Component because one child needs interactivity.
- Wrap pages in `PageWrapper` (`components/wrapper`). Wrap distinct sections in `SectionWrapper`.
- Put feature logic in `src/modules/<feature>/` (`*.controller.ts`, `*.service.ts`, `*.repository.ts`, `*.schema.ts`). HTTP entry points live in `app/api` and must use `handleApi`.
- Shared primitives belong in `components/ui`. Shared hooks belong in `hooks`.
- Create functional components that are small, focused, and primarily presentational.
- Separate logic from UI for larger features. Keep business logic in `src/modules/<feature>/`, not in JSX.
- Limit prop drilling. Prefer composition, URL state, or React Context over introducing global state libraries.
- Place page-specific components under `@/components/<feature>/`.
- API access from pages and components must go through dedicated service/API modules. Direct fetch calls from UI are forbidden.
- Wrap external calls in `try/catch` and fail gracefully with meaningful feedback.
- Store static assets under `public/assets/`. Prefer CDN URLs and modern formats (WebP/AVIF) where appropriate.
- Prefer native HTML, CSS, Server Components, and browser APIs before introducing JavaScript-only solutions or new dependencies.
- Do not leave custom `console` logging in production client bundles.

Styling, theming, internationalization, SEO, and accessibility each have dedicated specifications:

- [docs/THEMING.md](./docs/THEMING.md)
- [docs/INTERNATIONALIZATION.md](./docs/INTERNATIONALIZATION.md)
- [docs/SEO.md](./docs/SEO.md)

CSS strategy for this scaffold: **{{CSS_STRATEGY}}**.

---

## API Route and Server Logic

When adding Route Handlers:

- Export them through `handleApi` from `lib/api/handle-api.ts`. Do not export a bare `GET`/`POST` that calls a controller directly.
- Return data or a `NextResponse`. The wrapper logs method, path, status, and `elapsedMs`, and on throw logs the error and returns 500.
- Use `logger.info` / `logger.warn` / `logger.error` from `lib/logger.ts` for extra events inside services when needed.
- Validate and sanitize incoming data.
- Prefer existing patterns in `src/modules/` and `lib/` before inventing new ones.

Layered backend work:

```text
app/api/<resource>/route.ts   # handleApi(...)
  → <feature>.controller.ts
    → <feature>.service.ts
      → <feature>.repository.ts
        → Prisma / Redis via lib/
```

---

## Integrations

Every new third-party integration must be documented in [docs/INTEGRATIONS.md](./docs/INTEGRATIONS.md) before deployment. Update the existing section when an integration is modified, extended, or deprecated.

---

## Best Practices

- Serve production traffic over HTTPS. Avoid mixed content.
- Use `rel="noopener noreferrer"` when opening external links in a new tab.
- Do not request browser permissions unless a real feature needs them.
- Prevent hydration mismatches: be careful with theme detection, `window` / `document`, random values, and timestamps. Follow [docs/THEMING.md](./docs/THEMING.md).

---

## Optimization

- Prefer CDN-hosted assets and appropriately sized images via `next/image`.
- Use `next/font` for application fonts. See [docs/THEMING.md](./docs/THEMING.md).
- Reserve space for images and dynamic UI to protect Cumulative Layout Shift.
- Prefer server-side data fetching; avoid client waterfalls. See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).
- Choose rendering and caching deliberately. See [docs/CACHING.md](./docs/CACHING.md).
- Do not let third-party scripts block the critical rendering path. See [docs/INTEGRATIONS.md](./docs/INTEGRATIONS.md).

---

## ESLint and Quality Gates

- Avoid `any`. If unavoidable in a file, declare `/* eslint-disable @typescript-eslint/no-explicit-any */` at the top of that file only.
- Do not leave unused variables or methods.
- `tsc`, lint, lockfile check, and the production build must pass before committing. Husky `pre-commit` enforces Prettier, lockfile sync, `tsc --noEmit`, and `npm run build`.

---

## Version Control

### Branches

Create branches from the branch you intend to merge into (for example `development`):

- `feature/<feature-name>`
- `fix/<bug-name>`
- `refactor/<module-name>`

### Commits

The `commit-msg` hook requires:

```text
#<issue-number> <message>
```

Example: `#123 Fix table scroll bug`

The hook appends today's date (`YYYY-MM-DD`) to the message. Amend/reword strips a previous trailing date before appending the current one.

### Husky hooks

| Hook | Behaviour |
| --- | --- |
| `.husky/pre-commit` | Remove stale `.gitkeep` files, Prettier via lint-staged, package.json/lockfile pairing, `npm run check:lockfile`, `tsc --noEmit`, `npm run build` |
| `.husky/commit-msg` | Issue-number prefix and date stamp |
| `.husky/post-merge` | `npm install` (and `npx prisma generate` when Prisma is enabled) |

### Pull Requests

- Summarize every meaningful change after reviewing the full commit range.
- Include screenshots for UI changes when helpful.
- Do not merge to `production` or `development` unless explicitly instructed by a reviewer or repository owner.

### Changelog

Record meaningful features, fixes, and architectural changes in [docs/CHANGELOG.md](./docs/CHANGELOG.md) using the issue-oriented format.

---

## Production Audits

```text
Development → Production build → Production server/deployment
  → Lighthouse audit → Fix root causes → Re-test
```

---

## Definition of Done

A change is complete when:

- Requirements are satisfied and existing behaviour is preserved unless intentionally changed
- Code follows repository conventions and TypeScript/ESLint checks pass
- Relevant documentation under `docs/` is updated
- Responsive behaviour and WCAG AA accessibility expectations are met
- SEO and i18n requirements are satisfied for public pages where applicable
- Production-relevant surfaces do not introduce console errors, hydration mismatches, or mixed content
- Caching and rendering choices for new routes are intentional and recorded in [docs/CACHING.md](./docs/CACHING.md) when applicable
