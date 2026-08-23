# Architecture

High-level architecture for **{{PROJECT_NAME}}**: how the application is structured, why key decisions were made, and how to extend it safely.

Contribution workflow and the documentation map start in [CONTRIBUTING.md](../CONTRIBUTING.md).

> Follow these principles when implementing features. Preserve the existing architecture unless there is a clear technical justification and maintainer approval.

---

## Principles

- Server-first App Router architecture
- Separation of presentation, business logic, and integrations
- Modular, reusable components
- Type-safe TypeScript
- Performance-, accessibility-, and SEO-conscious implementation
- Minimal client-side JavaScript
- Prefer native browser capabilities before JavaScript-based solutions
- Avoid blocking the critical rendering path with unnecessary resources
- Maintainable, scalable folder structure

---

## Stack

<!-- GENERATED:STACK:START -->
<!-- GENERATED:STACK:END -->

---

## High-Level Flow

```text
User
  → app/ (pages, layouts) or app/api/ (route handlers)
    → src/modules/<feature> (controller → service → repository)
      → lib/ (clients, logger, handleApi; Prisma/Redis/i18n/Sentry when selected)
```

Typical interaction path:

```text
User interaction → app/api/<resource>/route.ts (handleApi)
  → <feature>.controller.ts → <feature>.service.ts
    → <feature>.repository.ts / <feature>.redis.ts → Response → UI update
```

---

## Project Structure

```text
app/                  # routes, layouts, pages
app/api/              # HTTP route handlers
components/ui/        # presentational primitives
components/wrapper/   # PageWrapper, SectionWrapper
hooks/                # useClickOutside, useCarousel, useInfiniteScroll, useModal
src/modules/<feature>/
lib/                  # prisma, redis, i18n, logger, handleApi, monitoring
types/
proxy.ts              # request interception (Next.js 16)
docs/
messages/             # present when the i18n add-on is selected
```

| Directory | Responsibility |
| --- | --- |
| `app/` | Routes, pages, layouts |
| `app/api/` | HTTP adapters. Export handlers through `handleApi` from `lib/api/handle-api.ts`; call module controllers |
| `lib/` | Clients and helpers. i18n lives in `lib/i18n/`. Logging lives in `lib/logger.ts` |
| `src/modules/<name>/` | `<name>.controller.ts`, `<name>.service.ts`, `<name>.repository.ts`, `<name>.schema.ts`, `index.ts`, and `<name>.redis.ts` when Redis is enabled |
| `components/ui/` | Shared primitives (Separator, Skeleton, ImageFallback) |
| `components/wrapper/` | `PageWrapper` for pages, `SectionWrapper` for page sections |
| `hooks/` | Shared client hooks (`useClickOutside`, `useCarousel`, `useInfiniteScroll`, `useModal`) |
| `proxy.ts` | Replaces `middleware.ts` on current Next.js |

There is no `infrastructure/` folder. Database and cache clients belong in `lib/`. Wrap every page in `PageWrapper`. Wrap distinct page sections in `SectionWrapper`.

Every `app/api` handler must be created with `handleApi`. That wrapper is the single entry point for HTTP: it records elapsed time, logs `info` / `warn` / `error` (method, path, status, error), and reports failures through `lib/monitoring/report.ts` (Sentry when that add-on is selected). Do not call controllers from a raw `GET`/`POST` export.

CSS strategy: **{{CSS_STRATEGY}}**.

---

## Add-ons

Selected add-ons contribute summaries in generated regions below. Do not edit inside `GENERATED` markers.

<!-- GENERATED:ADDONS:START -->
<!-- GENERATED:ADDONS:END -->

---

## Rendering Strategy

**Server Components** are the default. **Client Components** are used only for event handlers, React state, browser APIs, interactive UI, and client-side effects. Keep the Client Component boundary as small as possible.

---

## Data Fetching

Prefer server-side fetching and rendering. Avoid duplicate requests and sequential waterfalls when independent fetches can run in parallel. Caching and revalidation: [CACHING.md](./CACHING.md).

---

## Performance

Treat performance as part of architecture, not only as a late optimization pass. Minimize JavaScript shipped to the browser. Use `next/image` and `next/font`. Protect CLS with reserved space. Defer non-critical third-party scripts ([INTEGRATIONS.md](./INTEGRATIONS.md)).

### Core Web Vitals

| Metric | Target   | Focus                                                                          |
| ------ | -------- | ------------------------------------------------------------------------------ |
| LCP    | ≤ 2.5 s  | Hero imagery, server response, fonts, render-blocking resources, client JS     |
| INP    | ≤ 200 ms | Long tasks, expensive handlers, unnecessary client rendering                   |
| CLS    | ≤ 0.1    | Image dimensions, reserved dynamic space, font loading, client-init layout     |

---

## State Management

Use the simplest option that fits: local state, URL state, React Context, then server state. Do not introduce global client state libraries unless explicitly required.

---

## Cross-Cutting Concerns

| Concern                           | Spec                                                 |
| --------------------------------- | ---------------------------------------------------- |
| Internationalization              | [INTERNATIONALIZATION.md](./INTERNATIONALIZATION.md) |
| SEO, semantic HTML, accessibility | [SEO.md](./SEO.md)                                   |
| Caching / revalidation            | [CACHING.md](./CACHING.md)                           |
| Environment / secrets             | [ENVIRONMENT.md](./ENVIRONMENT.md)                   |
| Theming                           | [THEMING.md](./THEMING.md)                           |
| Integrations                      | [INTEGRATIONS.md](./INTEGRATIONS.md)                 |

---

## Architectural Constraints

- Reuse or extend existing modules before creating new ones
- Avoid duplicate implementations
- Preserve backward compatibility unless instructed otherwise
- Keep components focused on a single responsibility

Significant architectural changes must be reflected in this file and noted in [CHANGELOG.md](./CHANGELOG.md).

---

## Related Documentation

- [README.md](../README.md)
- [SETUP.md](../SETUP.md)
- [CONTRIBUTING.md](../CONTRIBUTING.md)
- [CACHING.md](./CACHING.md)
- [THEMING.md](./THEMING.md)
- [INTERNATIONALIZATION.md](./INTERNATIONALIZATION.md)
- [SEO.md](./SEO.md)
- [ENVIRONMENT.md](./ENVIRONMENT.md)
- [INTEGRATIONS.md](./INTEGRATIONS.md)
- [CHANGELOG.md](./CHANGELOG.md)
