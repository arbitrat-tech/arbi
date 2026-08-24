# Arbitrat CLI

This repository is **opinionated scaffolding for Arbitrat engineers**.

It is not a general-purpose starter marketplace. The defaults encode how we build products at [Arbitrat](https://arbitrat.org): TypeScript everywhere, Infisical for secrets, Husky for git hygiene, and explicit add-ons instead of a kitchen-sink template.

If that is not how you want to work, please move on. There are excellent official CLIs for Next.js and NestJS. We will not try to be all things to all teams.

If you do not know us: we are Arbitrat. Start at [arbitrat.org](https://arbitrat.org).

## Install

Engineers install the CLI once:

```bash
npm install -g @arbitrat/cli
# or
pnpm add -g @arbitrat/cli
```

The published packages ship **TypeScript source** (`src/index.ts` and friends). When you open them in `node_modules`, you should be reading `.ts` files, not a compiled dump.

Requires Node.js 20+.

## Create a workspace

```bash
arbi create workspace
```

You will be asked:

1. **Name**
2. **Stack** — Next.js or NestJS
3. If you chose **Next.js**: CSS (Tailwind or CSS Modules), then whether the backend should be **NestJS**
4. **Add-ons** for each app you are generating

### Next.js only

Plain Next.js app (npm), with Arbitrat overlay and optional add-ons.

### Next.js + NestJS

When you confirm a Nest backend, `arbi` creates a **pnpm workspace**:

```text
apps/web          Next.js UI
apps/api          NestJS HTTP API
packages/contracts   Shared TypeScript types
```

The Next app must not own Prisma. Persistence lives in Nest.

### NestJS only

Opinionated Nest service with the same secret and add-on model, without Next.

## Packages

| Package | Role |
| --- | --- |
| [`@arbitrat/cli`](./packages/cli) | `arbi` binary |
| [`@arbitrat/core`](./packages/core) | Filesystem, package.json, Infisical script wrapping, add-on graph |
| [`@arbitrat/next-generator`](./packages/next-generator) | Next.js generation |
| [`@arbitrat/nest-generator`](./packages/nest-generator) | NestJS generation |

## After generation

Put `INFISICAL_TOKEN` in `.env` (never commit it). Then:

| Kind | Dev | Prod (after `build`) |
| --- | --- | --- |
| Next.js only | `npm run dev` | `npm start` |
| Next.js + NestJS | `pnpm dev:web` and `pnpm dev:api` | `pnpm start:web` and `pnpm start:api` |
| NestJS only | `npm run start:dev` | `npm start` |

## Develop this repo

Requires Node.js 20+ and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm test
pnpm arbi -v
pnpm arbi create workspace
# or
pnpm arbi create workspace my-app
```

`pnpm arbi` runs the workspace CLI binary, so `-v` prints only `1.0.1`.

There is no build step. Packages expose TypeScript (`src/*.ts`) directly.

To put `arbi` on your PATH from this checkout, pnpm no longer supports `pnpm link --global`. From `packages/cli`:

```bash
cd packages/cli
pnpm add -g .
cd ../..
arbi create workspace
```

If global install complains about `workspace:*` dependencies, skip it and use `pnpm arbi` from this repo instead.

Until `@arbitrat/cli` is published, `pnpm add -g @arbitrat/cli` will 404. Use `pnpm arbi` or the link above.

How to publish (first time and later versions): [PUBLISH.md](./PUBLISH.md).

See [CONTRIBUTING.md](./CONTRIBUTING.md) for add-ons and tests.
