# Contributing

This repo is a pnpm workspace. Engineers install **`@arbitrat/cli`** from npm; `core` and the generators are private workspace packages bundled into that CLI.

## Local setup

Node.js 20+ and pnpm. Go 1.23+ is required when exercising the Go generator.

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

Generated **standalone** Next/Nest apps use npm. **pnpm monorepos** use `apps/*` (and `packages/contracts` when a Nest app is present). Add `INFISICAL_TOKEN` to each app’s `.env`. Standalone Go apps also get a minimal `package.json` for Infisical-wrapped scripts.

## Add a Next.js add-on

1. Implement `Addon` in `packages/next-generator/src/addons/<id>.ts`.
2. Register it in `packages/next-generator/src/addons/index.ts`.
3. Put templates under `packages/next-generator/templates/` when needed.
4. Contribute docs through `getDocumentation`.
5. Add tests under `packages/next-generator/tests/` or `packages/core/tests/`.

Nest add-ons live in `packages/nest-generator/src/addons.ts` until they grow enough to split.

Go add-ons live in `packages/go-generator/src/addons.ts` (sqlc, redis, docker, sentry, test). HTTP framework templates are under `packages/go-generator/templates/{chi,gin}/`.

Do not wrap Infisical yourself. Use `packageJson.scripts.add(name, command)` from `@arbitrat/core`.

## Tests

```bash
pnpm test
```

Publishing to npm (initial and updates) is documented in [PUBLISH.md](./PUBLISH.md).
