# Publishing `@arbitrat/cli` to npm

The root package `arbi` is private and is **not** published.

**Only `@arbitrat/cli` is published.** `@arbitrat/core`, `@arbitrat/next-generator`, `@arbitrat/nest-generator`, and `@arbitrat/go-generator` stay private workspace packages. On `pnpm pack` / `pnpm publish`, `prepack` vendors them into `packages/cli/vendor/` with `file:` dependencies so installers never fetch them from the registry. `postpack` restores the workspace `package.json`.

The CLI ships TypeScript source (`src/`) and runs through `tsx`. There is no compile step.

Requires Node.js 20+, pnpm 10, and an npm user that can publish under the `@arbitrat` org.

## One-time setup

1. Create an [npm](https://www.npmjs.com) account (2FA on).
2. Create the **`arbitrat`** organization: [npmjs.com/org/create](https://www.npmjs.com/org/create).
3. Add publishers: org → **Members**.
4. Log in on the machine that will publish:

```bash
npm login
npm whoami
```

5. Confirm org access:

```bash
npm org ls arbitrat
```

6. From the repo root:

```bash
pnpm install
pnpm test
```

## Publish

CLI is currently at `1.2.1`.

```bash
pnpm install
pnpm test
cd packages/cli && pnpm publish --access public && cd ../..
```

Dry-run / inspect the tarball:

```bash
cd packages/cli
pnpm pack --pack-destination /tmp
tar -tzf /tmp/arbitrat-cli-*.tgz | grep -E 'vendor/|package.json' | head -60
```

You should see `package/vendor/core`, `next-generator`, `nest-generator`, `go-generator` (including generator `templates/`).

After publish:

```bash
npm view @arbitrat/cli version
npm install -g @arbitrat/cli
arbi -v
```

Tag:

```bash
git tag v1.2.1
git push origin HEAD
git push origin v1.2.1
```

## Updates (later versions)

1. Merge the work you want to ship.
2. Bump `version` in **`packages/cli/package.json`** (optionally keep internal package versions in sync; only the CLI version is published).
3. Commit (`release: 1.2.0`).
4. `pnpm install && pnpm test`
5. `cd packages/cli && pnpm publish --access public && cd ../..`
6. Tag and push `v1.2.0`
7. Engineers refresh: `npm install -g @arbitrat/cli@latest`

## What not to do

- Do not publish the root `arbi` workspace (`"private": true`).
- Do not publish `@arbitrat/core` or the generators — they are `"private": true`.
- Do not commit `packages/cli/vendor/` or `package.json.prepack-backup` (gitignored / temporary).
- Do not run `npm publish` while `package.json` still has `workspace:*` without going through `pnpm publish` (prepack rewrites for you).
- Do not unpublish except for a genuine secrets leak, and only within npm’s unpublish window.

## Failures

| Symptom | Fix |
| --- | --- |
| `You must be logged in` | `npm login` |
| `ENEEDAUTH` / 403 on `@arbitrat/cli` | Org membership or 2FA OTP |
| `You cannot publish over the previously published version` | Bump CLI `version` |
| Install tries to fetch `@arbitrat/core` from npm | Confirm tarball contains `vendor/` and deps are `file:./vendor/...` |
| `Cannot find package 'execa'` (or similar) | Republish after ensuring prepack hoists vendor runtime deps onto the CLI; reinstall globally |
| Dirty `package.json` after a failed pack | `node packages/cli/scripts/vendor-workspace.mjs --clean` |
| Engineers still on the old CLI | `npm install -g @arbitrat/cli@latest` |
