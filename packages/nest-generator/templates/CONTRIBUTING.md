# Contribution Guidelines

This document is the entry point for contributors to **{{PROJECT_NAME}}**. It covers development standards, workflow, and where to find deeper technical documentation.

This service is maintained for **[Arbitrat](https://arbitrat.org)** engineers.

For local installation and environment setup, see [SETUP.md](./SETUP.md).

---

## Documentation Map

| Document | Scope |
| --- | --- |
| [SETUP.md](./SETUP.md) | Local development, Infisical, and how to run the API |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | Controllers, services, repositories, and persistence |
| [docs/CACHING.md](./docs/CACHING.md) | API / Redis caching conventions |
| [docs/ENVIRONMENT.md](./docs/ENVIRONMENT.md) | Environment variable registry |
| [docs/CHANGELOG.md](./docs/CHANGELOG.md) | Notable features, fixes, and architectural changes |

Read the relevant document before implementing work in that area. Keep those documents updated when behaviour or conventions change.

---

## Naming Conventions

- Feature folders: `src/modules/<feature>/`
- Feature files: `user.schema.ts`, `user.repository.ts`, `user.service.ts`, `user.controller.ts`, `users.module.ts`
- Methods and variables: `camelCase`
- Classes: `PascalCase`
- Names must clearly describe purpose

---

## TypeScript

- All application code must be TypeScript. Avoid `.js` except where the toolchain requires it.
- Prefer interfaces for object contracts. Never use `any` unless there is no practical alternative.
- Domain types for a feature live next to that feature (`*.schema.ts`). Shared cross-feature types belong in `src/types/`.
- Interfaces and types should be intentional and non-redundant.

---

## File Organization

Arrange each file in a stable order:

1. Imports
2. Constants
3. Types and interfaces
4. Injectable class (or helpers)
5. Exports

Keep related logic together. Project structure and architectural boundaries are defined in [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

---

## Feature modules

Put each domain in `src/modules/<feature>/`:

```text
src/modules/users/
  user.schema.ts        # types / DTOs
  user.repository.ts    # persistence only
  user.service.ts       # business rules
  user.controller.ts    # HTTP adapter
  users.module.ts       # Nest module wiring
  index.ts
```

Layered flow:

```text
HTTP  →  controller  →  service  →  repository  →  Prisma / Redis / memory
```

- Controllers must not import Prisma, Redis, or other infrastructure clients.
- Services must not import Nest `@Controller` or HTTP types.
- Repositories are the only place that talks to persistence.

Register the feature module in `src/app.module.ts`.

---

## Documentation Standards (TSDoc)

Use TSDoc for exported entities. Documentation must be formal, concise, and kept in sync with the implementation. Do not restate what the code already makes obvious.

Every exported entity must include a multi-line TSDoc comment covering:

- Purpose and responsibility
- `@param` for every parameter
- `@returns` where applicable
- Side effects, assumptions, limitations, or usage constraints when helpful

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
- Never store, share, or commit secret values.
- When a new variable is introduced, update [docs/ENVIRONMENT.md](./docs/ENVIRONMENT.md) (name and purpose) before deploying.

Setup details for the local Infisical token are in [SETUP.md](./SETUP.md).

---

## API Standards

- Validate and sanitize incoming data in the controller or a dedicated DTO/schema file.
- Wrap external calls in `try/catch` (or Nest exception filters) and fail with meaningful HTTP errors.
- Prefer existing patterns in `src/modules/` before inventing new ones.
- The HTTP API listens on port **3001** by default (`PORT` in `.env`).

---

## ESLint and Quality Gates

- Avoid `any`.
- Do not leave unused variables or methods.
- `typecheck`, lint, and the production build must pass before committing.

---

## Version Control

### Branches

Create branches from the branch you intend to merge into:

- `feature/<feature-name>`
- `fix/<bug-name>`
- `refactor/<module-name>`

### Commits

The `commit-msg` hook requires:

```text
#<issue-number> <message>
```

Example: `#123 Fix user list pagination`

### Pull Requests

- Summarize every meaningful change after reviewing the full commit range.
- Do not merge to `production` or `development` unless explicitly instructed by a reviewer or repository owner.

---

## Changelog

Record meaningful features, fixes, and architectural changes in [docs/CHANGELOG.md](./docs/CHANGELOG.md) using the issue-oriented format.

Cache decisions belong in [docs/CACHING.md](./docs/CACHING.md).

---

## Definition of Done

A change is complete when:

- Requirements are satisfied and existing behaviour is preserved unless intentionally changed
- Code follows repository conventions and TypeScript checks pass
- Relevant documentation under `docs/` is updated (`ENVIRONMENT`, `CACHING`, `CHANGELOG` when applicable)
- Persistence stays behind repositories
- Secrets remain in Infisical, not in git
