# Arbitrat CLI

This repository is **opinionated scaffolding for Arbitrat engineers**.

It is not a general-purpose starter marketplace. The defaults encode how we build products at [Arbitrat](https://arbitrat.org): Infisical for secrets, Husky for git hygiene, explicit add-ons, and first-class Next.js / NestJS / Go (chi) apps.

If that is not how you want to work, please move on. There are excellent official CLIs for Next.js, NestJS, and Go. We will not try to be all things to all teams.

If you do not know us: we are Arbitrat. Start at [arbitrat.org](https://arbitrat.org).

## Install

Engineers install the CLI once:

```bash
npm install -g @arbitrat/cli
# or
pnpm add -g @arbitrat/cli
```

The published packages ship **TypeScript source** (`src/index.ts` and friends). When you open them in `node_modules`, you should be reading `.ts` files, not a compiled dump.

Requires Node.js 20+. Go 1.23+ is required to generate Golang apps.

## Create a workspace

```bash
arbi create workspace
```

You will be asked:

1. **Name**
2. **Layout** — pnpm monorepo or standalone single repo
3. **Apps** — for monorepos, loop **Create new app** / **Done** (at least one app); each app is Next.js, NestJS, or Golang
4. **Add-ons** for each app you are generating

### Standalone

One app at the repo root (npm for Next/Nest; Go still gets a minimal `package.json` for Infisical scripts).

### pnpm monorepo

```text
apps/<name>          Next, Nest, and/or Go apps (any number)
packages/contracts   Shared TypeScript types (only when a Nest app is present)
```

Prisma / sqlc / Redis belong on Nest or Go backends. Next does not own persistence when a backend app is in the workspace.

## Packages

| Package | Role | Published |
| --- | --- | --- |
| [`@arbitrat/cli`](./packages/cli) | `arbi` binary | Yes (only public package) |
| [`@arbitrat/core`](./packages/core) | Filesystem, package.json, Infisical script wrapping, add-on graph | No (vendored into CLI on publish) |
| [`@arbitrat/next-generator`](./packages/next-generator) | Next.js generation | No (vendored into CLI on publish) |
| [`@arbitrat/nest-generator`](./packages/nest-generator) | NestJS generation | No (vendored into CLI on publish) |
| [`@arbitrat/go-generator`](./packages/go-generator) | Go (chi or gin + sqlc) generation | No (vendored into CLI on publish) |

## After generation

Put `INFISICAL_TOKEN` in `.env` (never commit it). Then:

| Kind | Dev | Prod (after `build`) |
| --- | --- | --- |
| Standalone Next.js | `npm run dev` | `npm start` |
| Standalone NestJS | `npm run start:dev` | `npm start` |
| Standalone Go | `npm run start:dev` | `npm run build && npm start` |
| Monorepo app | `pnpm dev:<name>` | `pnpm start:<name>` |

## Develop this repo

Requires Node.js 20+ and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm test
```

See [CONTRIBUTING.md](./CONTRIBUTING.md).
