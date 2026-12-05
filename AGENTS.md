# Agent instructions

This is the **Arbitrat CLI monorepo** (`@arbitrat/cli`), not a Next.js application.

- Strict TypeScript; no `any`.
- Packages: `packages/cli`, `packages/core`, `packages/next-generator`, `packages/nest-generator`, `packages/go-generator`.
- Keep add-ons isolated in the owning generator; shared primitives live in `@arbitrat/core`.
- Only `@arbitrat/cli` is published to npm; other workspace packages are private and vendored into the CLI on pack/publish.
- Packages expose TypeScript via `src/index.ts`.
- Read `CONTRIBUTING.md` before structural changes.
