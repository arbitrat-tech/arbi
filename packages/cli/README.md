# @arbitrat/cli

`arbi` is the Arbitrat workspace generator. One command, a few prompts, and a project that already looks like we meant it — Infisical, git hooks, and add-ons instead of a kitchen-sink template.

We are opinionated on purpose. If you wanted a buffet, `create-next-app`, `@nestjs/cli`, and the Go toolchain are excellent. This is the house tasting menu.

Who we are: [arbitrat.org](https://arbitrat.org)

## Install

Node.js 20+. Go 1.23+ when generating Golang apps.

```bash
npm install -g @arbitrat/cli
# or
pnpm add -g @arbitrat/cli
```

Confirm it landed:

```bash
arbi -v
```

## What `arbi` does

```bash
arbi create workspace
# or skip the name prompt
arbi create workspace my-app
```

The wizard asks, in order:

1. **Name** — directory and package name
2. **Layout** — pnpm monorepo or standalone single repo
3. **Apps**
   - **Standalone**: one app — Next.js, NestJS, or Golang
   - **Monorepo**: loop with **Create new app** and **Done** (at least one app required). Each app gets a name and type.
4. **Add-ons** for each app (Space toggles, Enter confirms; none is a valid answer)

It refuses to write into a directory that already exists. That is a feature, not a lack of ambition.

## What you get

Every generated project includes:

- Infisical-wrapped npm/pnpm scripts (`INFISICAL_TOKEN` in `.env`, never committed)
- Husky (`pre-commit`, `commit-msg`, `post-merge`) plus Prettier / lint-staged (workspace root for monorepos)
- A small, real starting point — not an empty folder with a README that says “TODO”

### Next.js

App Router overlay, `src/modules` for business logic, Tailwind or CSS Modules.

### NestJS

HTTP API on port **3001+**, layered modules, optional Prisma/Redis/Docker/Sentry/Jest.

### Golang

HTTP API with **chi** or **gin** (you choose), the same layering story (`handler` → `service` → `repository`), minimal `package.json` for scripts, optional sqlc + migrate / Redis / Docker / Sentry / Go tests.

### pnpm monorepo

```text
apps/<name>           any mix of Next / Nest / Go
packages/contracts    only when a Nest app is present
```

Root scripts are generated per app: `dev:<name>`, `build:<name>`, `typecheck`, DB filters (`prisma:*`, `sqlc:generate`, `db:migrate`) when selected.

Prisma, sqlc, and Redis are offered on **backends only**. Persistence does not live in Next.js when Nest or Go is in the room.

## After generation

Put `INFISICAL_TOKEN` in `.env` (or each `apps/<name>/.env` in a workspace). Then:

| Kind | Dev | Prod (after `build`) |
| --- | --- | --- |
| Standalone Next.js | `npm run dev` | `npm start` |
| Standalone NestJS | `npm run start:dev` | `npm start` |
| Standalone Go | `npm run start:dev` | `npm run build && npm start` |
| Monorepo | `pnpm dev:<name>` | `pnpm start:<name>` |

That is the current capacity of `arbi`. If a prompt is not in the wizard, it is not a secret flag — it is not built yet.
