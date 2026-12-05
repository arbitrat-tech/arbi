# Publishing `@arbitrat/*` to npm

The root package `arbi` is private and is **not** published. Only these packages go to the registry:

| Package | Depends on |
| --- | --- |
| `@arbitrat/core` | — |
| `@arbitrat/next-generator` | `@arbitrat/core` |
| `@arbitrat/nest-generator` | `@arbitrat/core` |
| `@arbitrat/go-generator` | `@arbitrat/core` |
| `@arbitrat/cli` | core + next/nest/go generators |

They ship TypeScript source (`src/`). There is no compile step. pnpm rewrites `workspace:*` to real versions on publish.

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

## Initial publish (first time on npm)

Publish **core first**, then the generators, then the CLI. All packages are currently at `1.0.1`.

```bash
cd packages/core && pnpm publish --access public && cd ../..
cd packages/next-generator && pnpm publish --access public && cd ../..
cd packages/nest-generator && pnpm publish --access public && cd ../..
cd packages/go-generator && pnpm publish --access public && cd ../..
cd packages/cli && pnpm publish --access public && cd ../..
```

`--access public` is required for scoped packages; `publishConfig.access` in each `package.json` already matches this.

Dry-run before the first real publish:

```bash
pnpm --filter @arbitrat/core publish --dry-run --access public
```

After all packages succeed:

```bash
npm view @arbitrat/cli version
npm install -g @arbitrat/cli
arbi -v
```

Tag the git commit:

```bash
git tag v1.0.0
git push origin v1.0.0
```

## Updates (later versions)

Keep package versions in lockstep unless you have a reason not to (CLI always depends on the generators at the same release).

1. Merge the work you want to ship.
2. Bump `version` in:

   - `packages/core/package.json`
   - `packages/next-generator/package.json`
   - `packages/nest-generator/package.json`
   - `packages/go-generator/package.json`
   - `packages/cli/package.json`

   Example: `1.0.0` → `1.1.0` (features) or `1.0.1` (fixes).

3. Commit the version bump (`release: 1.1.0`).
4. Reinstall and test so the lockfile still matches:

```bash
pnpm install
pnpm test
```

5. Publish in the same order as the first release:

```bash
cd packages/core && pnpm publish && cd ../..
cd packages/next-generator && pnpm publish && cd ../..
cd packages/nest-generator && pnpm publish && cd ../..
cd packages/go-generator && pnpm publish && cd ../..
cd packages/cli && pnpm publish && cd ../..
```

   npm will refuse if that version already exists. Do not use `--force`.

6. Tag and push:

```bash
git tag v1.1.0
git push origin HEAD
git push origin v1.1.0
```

7. Tell engineers to refresh the global CLI:

```bash
npm install -g @arbitrat/cli@latest
# or
pnpm add -g @arbitrat/cli@latest
arbi -v
```

## What not to do

- Do not publish the root `arbi` workspace (`"private": true`).
- Do not run `npm publish` from a package that still has `"workspace:*"` **without pnpm** — npm will not rewrite those specifiers. Always use `pnpm publish`.
- Do not skip `@arbitrat/core` when generators or the CLI changed.
- Do not unpublish except for a genuine secrets leak, and only within npm’s unpublish window.

## Failures

| Symptom | Fix |
| --- | --- |
| `You must be logged in` | `npm login` |
| `ENEEDAUTH` / 403 on `@arbitrat/...` | You are not in the `arbitrat` org, or 2FA OTP is missing |
| `You cannot publish over the previously published version` | Bump `version` and publish again |
| `403 Forbidden` scoped package | Pass `--access public` (already in `publishConfig`) |
| Engineers still on the old CLI | They need `npm install -g @arbitrat/cli@latest` |
