# @arbitrat/nest-generator

Generates an Arbitrat NestJS service: a standalone npm app, or `apps/<name>` inside a pnpm monorepo from `@arbitrat/cli`.

When Nest is present in a monorepo, `packages/contracts` is created and wired in. Persistence belongs on the API (Nest or Go), not in Next.js, once a backend exists. We are not subtle about that, and we will not pretend otherwise in a README.

Opinionated for Arbitrat engineers. [arbitrat.org](https://arbitrat.org)

## Install

```bash
npm install @arbitrat/nest-generator
```

Depends on `@arbitrat/core`. Node.js 20+. Ships TypeScript source.

Most people should use the CLI instead:

```bash
npm install -g @arbitrat/cli
arbi create workspace
```

## What it generates

Starts from `@nestjs/cli` (`nest new`, TypeScript, strict), then applies the Arbitrat overlay:

- Infisical-wrapped scripts and Husky (unless you skip hooks)
- Prettier
- A users feature module (`src/modules/users`) as the pattern to copy, not a product
- HTTP default port **3001** (so it can sit next to Next on 3000 without an argument)
- Optional `packages/contracts` dependency when generated as workspace `apps/api`

Jest already comes with the Nest CLI baseline. The Jest add-on makes the Arbitrat extras explicit.

## Add-ons

| Id | Name | Notes |
| --- | --- | --- |
| `jest` | Jest | Jest + ts-jest + a smoke spec |
| `prisma` | Prisma | Prisma + Postgres, global `PrismaModule`, repositories |
| `redis` | Redis | `RedisService` |
| `docker` | Docker | Production Dockerfile (`node dist/main.js`) |
| `sentry` | Sentry | `@sentry/node` via `src/instrument.ts` |

Add-ons live in [`src/addons.ts`](./src/addons.ts) until they earn their own files.

## Programmatic use

```ts
import { generateNestApp } from "@arbitrat/nest-generator";

await generateNestApp({
  projectName: "api",
  targetDir: "./api",
  selectedAddons: ["prisma", "sentry"],
});
```

Optional flags: `packageManager` (`npm` | `pnpm`), `skipGit`, `skipHusky`, `skipInstall`, `contractsPackage` (workspace name of shared types).

Entry: [`src/index.ts`](./src/index.ts).
