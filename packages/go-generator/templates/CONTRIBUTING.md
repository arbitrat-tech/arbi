# Contribution Guidelines

This document is the entry point for contributors to **{{PROJECT_NAME}}**. It covers development standards, workflow, and where to find deeper technical documentation.

This service is maintained for **[Arbitrat](https://arbitrat.org)** engineers.

HTTP framework: **{{HTTP_FRAMEWORK}}**.

For local installation and environment setup, see [SETUP.md](./SETUP.md).

---

## Documentation Map

| Document | Scope |
| --- | --- |
| [SETUP.md](./SETUP.md) | Local development, Infisical, and how to run the API |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | Handlers, services, repositories, and persistence |
| [docs/CACHING.md](./docs/CACHING.md) | API / Redis caching conventions |
| [docs/ENVIRONMENT.md](./docs/ENVIRONMENT.md) | Environment variable registry |
| [docs/CHANGELOG.md](./docs/CHANGELOG.md) | Notable features, fixes, and architectural changes |

Read the relevant document before implementing work in that area. Keep those documents updated when behaviour or conventions change.

---

## Naming Conventions

- Feature folders: `internal/modules/<feature>/`
- Feature files: `schema.go`, `repository.go`, `service.go`, `handler.go`
- Exported identifiers: `PascalCase`
- Unexported identifiers: `camelCase`
- Names must clearly describe purpose

---

## Go

- Prefer small interfaces owned by the consumer.
- Domain types for a feature live next to that feature (`schema.go`).
- Do not use `any` / empty interfaces unless there is no practical alternative.

---

## Feature modules

Put each domain in `internal/modules/<feature>/`:

```text
internal/modules/users/
  schema.go        # types / DTOs
  repository.go    # persistence only
  service.go       # business rules
  handler.go       # HTTP adapter ({{HTTP_FRAMEWORK}})
```

Layered flow:

```text
HTTP  →  handler  →  service  →  repository  →  sqlc / Redis / memory
```

- Handlers must not import sqlc, Redis, or other infrastructure clients directly.
- Services must not import HTTP framework types (`net/http`, chi, or gin).
- Repositories are the only place that talks to persistence.

Wire the feature in `internal/httpserver/router.go`.

---

## Secrets

Runnable npm/pnpm scripts are wrapped with Infisical via `@arbitrat/core` conventions (`dotenv -- infisical run -- …`). Put `INFISICAL_TOKEN` in `.env`. Never commit secrets.

When a new variable is introduced, update [docs/ENVIRONMENT.md](./docs/ENVIRONMENT.md) before deploying.

---

## Changelog and caching

Record meaningful features, fixes, and architectural changes in [docs/CHANGELOG.md](./docs/CHANGELOG.md).

Cache decisions belong in [docs/CACHING.md](./docs/CACHING.md).

---

## Commits

Commit messages must start with an issue number:

```text
#123 Fix users list pagination
```

Who we are: [arbitrat.org](https://arbitrat.org)
