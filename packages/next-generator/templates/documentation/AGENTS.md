<!-- BEGIN:nextjs-agent-rules -->

# AGENTS.md

Agent operating rules for **{{PROJECT_NAME}}**, maintained by **Arbitrat**.

Human contribution standards, workflow, and the documentation map live in **[CONTRIBUTING.md](./CONTRIBUTING.md)**. Keep this file synchronized with CONTRIBUTING when standards change. For deeper topic rules, follow the linked documents under `docs/` rather than inventing conventions.

---

# IMPORTANT

This project uses a modern version of Next.js whose APIs and conventions may differ from your training data.

**Before modifying framework-level code, always consult the relevant documentation inside:**

```text
node_modules/next/dist/docs/
```

Never assume older Next.js behaviour. If documentation contradicts prior knowledge, follow the documentation.

---

# Decision Priority

When making implementation decisions, optimize in this order:

1. Correctness
2. Existing project conventions
3. Maintainability
4. Readability
5. Performance
6. Developer convenience

When requirements are ambiguous:

- Preserve existing behaviour
- Avoid assumptions
- Request clarification whenever a decision could affect architecture or UX

---

# Documentation Map

| Document                                                       | Scope                                                      |
| -------------------------------------------------------------- | ---------------------------------------------------------- |
| [SETUP.md](./SETUP.md)                                         | Local development setup                                    |
| [CONTRIBUTING.md](./CONTRIBUTING.md)                           | Contribution standards and workflow (human entry point)    |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)                 | Architecture, rendering, performance, and Core Web Vitals  |
| [docs/CACHING.md](./docs/CACHING.md)                           | Caching and revalidation strategy                          |
| [docs/THEMING.md](./docs/THEMING.md)                           | Theme provider, tokens, fonts, contrast, focus, and motion |
| [docs/INTERNATIONALIZATION.md](./docs/INTERNATIONALIZATION.md) | Locale routing, dictionaries, and localization rules       |
| [docs/SEO.md](./docs/SEO.md)                                   | Semantic HTML, accessibility, metadata, and SEO            |
| [docs/ENVIRONMENT.md](./docs/ENVIRONMENT.md)                   | Environment variable registry                              |
| [docs/INTEGRATIONS.md](./docs/INTEGRATIONS.md)                 | Third-party integration registry and loading rules         |
| [docs/CHANGELOG.md](./docs/CHANGELOG.md)                       | Version history of meaningful changes                      |

Read the relevant document before implementing work in that area. Update those documents when behaviour or conventions change.

---

# Tech Stack

- TypeScript (strict mode)
- React
- Next.js (App Router)
- {{CSS_STRATEGY}}
- ESLint
- Prettier
- Infisical for secrets
- Husky (`pre-commit`, `commit-msg`, `post-merge`)

---

# Repository Structure

```text
app/
app/api/
components/ui/
components/wrapper/
hooks/                # useClickOutside, useCarousel, useInfiniteScroll, useModal
src/modules/
lib/
types/
proxy.ts
docs/
```

Business logic belongs in **src/modules** (service/repository), not in components or route files. Route handlers under `app/api` must use `handleApi` from `lib/api/handle-api.ts`, then call controllers. Logging uses `lib/logger.ts`. i18n configuration lives in `lib/i18n`. Shared UI primitives live in `components/ui`; layout shells live in `components/wrapper`. Request interception uses `proxy.ts`, not `middleware.ts`.

---

# Coding Standards

Always:

- Use TypeScript strict mode
- Prefer interfaces for object contracts
- Never use `any` unless there is no practical alternative
- Never disable TypeScript errors unless explicitly requested
- Prefer named exports
- Write small focused functions
- Prefer composition over inheritance
- Remove dead code and unused imports
- Reuse existing utilities before introducing new ones

Naming:

- Components: `PascalCase.tsx`
- Other code files: `camelCase.extension`
- Methods and variables: `camelCase` (except components and true constants)

File organization: imports → constants → types → utilities → main implementation → helpers → exports.

---

# React and Frontend

Prefer Server Components by default. Client Components only when interactivity requires them. Keep client boundaries small. Direct fetch calls from UI are forbidden; use dedicated service modules.

Treat console errors, unhandled rejections, hydration mismatches, and failed resource requests as defects unless documented.

---

# Styling and Layout

CSS strategy for this project: **{{CSS_STRATEGY}}**. Follow [docs/THEMING.md](./docs/THEMING.md). Do not hardcode theme-specific colours in components.

---

# Accessibility

All new UI must satisfy WCAG AA. Full rules: [docs/SEO.md](./docs/SEO.md). Focus, contrast, and reduced motion: [docs/THEMING.md](./docs/THEMING.md).

---

# Performance

Optimize for Core Web Vitals, minimal client JavaScript, `next/image`, and `next/font`. Choose caching deliberately ([docs/CACHING.md](./docs/CACHING.md)). Full guidance: [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

Lighthouse scores are a quality indicator (aim **90+** where practical). Audit production builds, not only `next dev`.

---

# SEO and Internationalization

Public pages must use the Metadata API, meaningful titles and descriptions, canonical URLs, and semantic HTML.

- SEO: [docs/SEO.md](./docs/SEO.md)
- i18n: [docs/INTERNATIONALIZATION.md](./docs/INTERNATIONALIZATION.md)

---

# Environment

Never commit `.env`, secrets, API keys, tokens, or credentials. Secrets are managed through Infisical. Do not create Infisical secrets yourself; ask an authorized administrator. When a new variable is introduced, update [docs/ENVIRONMENT.md](./docs/ENVIRONMENT.md) before deploying.

---

# Documentation (TSDoc) and Traceability

Every exported entity must include a multi-line TSDoc comment covering purpose, `@param`, `@returns` where applicable, important behaviour, and side effects or constraints.

Annotate code introduced or modified for the current task:

```ts
// Added/Modified by <Author> for <Issue No.>
```

```ts
// Added/Modified by <Author> for <Issue No.> — START
// ...modified code...
// Added/Modified by <Author> for <Issue No.> — END
```

Do not annotate unchanged code. If author name and/or issue number is unknown, ask instead of assuming.

Meaningful changes must update [docs/CHANGELOG.md](./docs/CHANGELOG.md).

---

# Git Hygiene

Keep changes scoped to the requested task. Commit messages must match:

```text
#<issue-number> <message>
```

Example: `#123 Fix table scroll bug`

Follow branch and PR conventions in [CONTRIBUTING.md](./CONTRIBUTING.md).

---

# Testing and Definition of Done

Before considering work complete:

- Project builds successfully; TypeScript and ESLint pass
- Relevant `docs/` updated
- WCAG AA accessibility expectations met
- Caching/rendering choices for new routes recorded in [docs/CACHING.md](./docs/CACHING.md) when applicable

---

# Arbitrat Engineering Principles

Every contribution should:

- Prefer simplicity over cleverness
- Prefer readability over brevity
- Prefer maintainability over premature optimization
- Reuse existing abstractions before creating new ones
- Produce production-ready code
- Preserve backwards compatibility unless instructed otherwise
- Leave the codebase cleaner than it was found

<!-- END:nextjs-agent-rules -->
