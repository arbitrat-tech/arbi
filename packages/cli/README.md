# @arbitrat/cli

Global CLI for Arbitrat engineers.

```bash
npm install -g @arbitrat/cli
arbi create workspace
```

From this monorepo (unpublished):

```bash
pnpm install
pnpm arbi create workspace
# or, from packages/cli (pnpm 10+):
pnpm add -g .
arbi create workspace
```

This tool is **opinionated**. It exists so Arbitrat teams start from the same TypeScript, Infisical, and git-hook baseline. If you want a neutral starter, use `create-next-app` or `@nestjs/cli` instead.

Who we are: [arbitrat.org](https://arbitrat.org)

The entrypoint is TypeScript: [`src/cli.ts`](./src/cli.ts).
