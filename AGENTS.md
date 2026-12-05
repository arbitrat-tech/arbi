# Agent instructions

This is the **Arbitrat CLI monorepo** (`@arbitrat/cli`), not a Next.js application.

- Strict TypeScript; no `any`.
- Packages: `packages/cli`, `packages/core`, `packages/next-generator`, `packages/nest-generator`, `packages/go-generator`.
- Keep add-ons isolated in the owning generator; shared primitives live in `@arbitrat/core`.
- Published packages expose TypeScript via `src/index.ts`.
- Read `CONTRIBUTING.md` before structural changes.
