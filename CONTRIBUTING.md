# Contributing

This repo is a pnpm workspace that publishes TypeScript packages for Arbitrat engineers.

## Local setup

Node.js 20+ and pnpm.

```bash
pnpm install
pnpm test
```

Run the generator without installing from npm:

```bash
pnpm arbi create workspace
pnpm arbi create workspace my-app
```

To put `arbi` on PATH (pnpm 10+ requires this instead of `pnpm link --global`):

```bash
cd packages/cli
pnpm add -g .
cd ../..
arbi create workspace
```

Generated Next-only and Nest-only apps use npm. Next + Nest uses pnpm (`apps/web`, `apps/api`, `packages/contracts`). Add `INFISICAL_TOKEN` to each app’s `.env`.

## Add a Next.js add-on

1. Implement `Addon` in `packages/next-generator/src/addons/<id>.ts`.
2. Register it in `packages/next-generator/src/addons/index.ts`.
3. Put templates under `packages/next-generator/templates/` when needed.
4. Contribute docs through `getDocumentation`.
5. Add tests under `packages/next-generator/tests/` or `packages/core/tests/`.

Nest add-ons live in `packages/nest-generator/src/addons.ts` until they grow enough to split.

Do not wrap Infisical yourself. Use `packageJson.scripts.add(name, command)` from `@arbitrat/core`.

## Tests

```bash
pnpm test
```

Publishing to npm (initial and updates) is documented in [PUBLISH.md](./PUBLISH.md).
