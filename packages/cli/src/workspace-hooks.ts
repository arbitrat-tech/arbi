export type WorkspaceAppKind = "next" | "nest" | "golang";

export interface WorkspaceAppMeta {
  name: string;
  kind: WorkspaceAppKind;
  selectedAddons: string[];
}

export interface WorkspaceHookOptions {
  /** Present only when at least one Nest app is in the workspace. */
  contractsFilter?: string;
  apps: WorkspaceAppMeta[];
}

export function workspaceRootScripts(options: WorkspaceHookOptions): Record<string, string> {
  const { contractsFilter, apps } = options;
  const scripts: Record<string, string> = {
    prepare: "husky",
    "check:lockfile": "pnpm install --frozen-lockfile --ignore-scripts",
  };

  const buildParts: string[] = [];
  const typecheckParts: string[] = [];

  if (contractsFilter) {
    scripts["build:contracts"] = `pnpm --filter ${contractsFilter} build`;
    buildParts.push(`pnpm --filter ${contractsFilter} build`);
    typecheckParts.push(`pnpm --filter ${contractsFilter} typecheck`);
  }

  for (const app of apps) {
    const filter = app.name;
    if (app.kind === "next") {
      scripts[`dev:${filter}`] = `pnpm --filter ${filter} dev`;
      scripts[`start:${filter}`] = `pnpm --filter ${filter} start`;
      scripts[`build:${filter}`] = `pnpm --filter ${filter} build`;
      scripts[`build:${filter}:ci`] = `pnpm --filter ${filter} build:ci`;
      scripts[`lint:${filter}`] = `pnpm --filter ${filter} lint`;
      scripts[`typecheck:${filter}`] = `pnpm --filter ${filter} typecheck`;
      buildParts.push(`pnpm --filter ${filter} build`);
      typecheckParts.push(`pnpm --filter ${filter} typecheck`);
      continue;
    }

    if (app.kind === "nest") {
      scripts[`dev:${filter}`] = `pnpm --filter ${filter} start:dev`;
      scripts[`start:${filter}`] = `pnpm --filter ${filter} start`;
      scripts[`build:${filter}`] = contractsFilter
        ? `pnpm --filter ${contractsFilter} build && pnpm --filter ${filter} build`
        : `pnpm --filter ${filter} build`;
      scripts[`lint:${filter}`] = `pnpm --filter ${filter} lint`;
      scripts[`typecheck:${filter}`] = `pnpm --filter ${filter} typecheck`;
      scripts[`test:${filter}`] = `pnpm --filter ${filter} test`;
      buildParts.push(`pnpm --filter ${filter} build`);
      typecheckParts.push(`pnpm --filter ${filter} typecheck`);
      if (app.selectedAddons.includes("prisma")) {
        scripts[`prisma:generate:${filter}`] = `pnpm --filter ${filter} prisma:generate`;
        scripts[`prisma:migrate:${filter}`] = `pnpm --filter ${filter} prisma:migrate`;
      }
      continue;
    }

    scripts[`dev:${filter}`] = `pnpm --filter ${filter} start:dev`;
    scripts[`start:${filter}`] = `pnpm --filter ${filter} start`;
    scripts[`build:${filter}`] = `pnpm --filter ${filter} build`;
    scripts[`typecheck:${filter}`] = `pnpm --filter ${filter} typecheck`;
    scripts[`test:${filter}`] = `pnpm --filter ${filter} test`;
    buildParts.push(`pnpm --filter ${filter} build`);
    typecheckParts.push(`pnpm --filter ${filter} typecheck`);
    if (app.selectedAddons.includes("sqlc")) {
      scripts[`sqlc:generate:${filter}`] = `pnpm --filter ${filter} sqlc:generate`;
      scripts[`db:migrate:${filter}`] = `pnpm --filter ${filter} db:migrate`;
    }
  }

  const prismaApps = apps.filter(
    (app) => app.kind === "nest" && app.selectedAddons.includes("prisma"),
  );
  if (prismaApps.length === 1) {
    const name = prismaApps[0]!.name;
    scripts["prisma:generate"] = `pnpm --filter ${name} prisma:generate`;
    scripts["prisma:migrate"] = `pnpm --filter ${name} prisma:migrate`;
  }

  const sqlcApps = apps.filter(
    (app) => app.kind === "golang" && app.selectedAddons.includes("sqlc"),
  );
  if (sqlcApps.length === 1) {
    const name = sqlcApps[0]!.name;
    scripts["sqlc:generate"] = `pnpm --filter ${name} sqlc:generate`;
    scripts["db:migrate"] = `pnpm --filter ${name} db:migrate`;
  }

  if (buildParts.length > 0) {
    scripts.build = buildParts.join(" && ");
  }
  if (typecheckParts.length > 0) {
    scripts.typecheck = typecheckParts.join(" && ");
  }

  return scripts;
}

export function workspacePreCommitHook(options: WorkspaceHookOptions): string {
  const { contractsFilter, apps } = options;
  const prismaApps = apps.filter(
    (app) => app.kind === "nest" && app.selectedAddons.includes("prisma"),
  );
  const hasRootPrismaAlias = prismaApps.length === 1;

  const prismaBlock = hasRootPrismaAlias
    ? `
echo "Generating Prisma Client for typecheck..."
pnpm prisma:generate
if [ $? -ne 0 ]; then
  echo "❌ prisma generate failed. Commit aborted."
  exit 1
fi
`
    : prismaApps.length > 0
      ? prismaApps
          .map(
            (app) => `
echo "Generating Prisma Client for ${app.name}..."
pnpm prisma:generate:${app.name}
if [ $? -ne 0 ]; then
  echo "❌ prisma generate failed for ${app.name}. Commit aborted."
  exit 1
fi
`,
          )
          .join("")
      : "";

  const packageJsonChecks = [
    "package.json",
    "pnpm-workspace.yaml",
    ...apps.map((app) => `apps/${app.name}/package.json`),
    ...(contractsFilter ? ["packages/contracts/package.json"] : []),
  ];

  const manifestChecks = packageJsonChecks
    .map((file) => `echo "$STAGED_FILES" | grep -qx '${file}' && MANIFEST_CHANGED=1`)
    .join("\n");

  const buildBlocks: string[] = [];
  if (contractsFilter) {
    buildBlocks.push(`
echo "Building shared contracts..."
pnpm --filter ${contractsFilter} build
if [ $? -ne 0 ]; then
  echo "❌ ${contractsFilter} build failed. Commit aborted."
  exit 1
fi
`);
  }

  for (const app of apps) {
    if (app.kind === "next") {
      buildBlocks.push(`
echo "Building frontend (${app.name})..."
pnpm --filter ${app.name} build:ci
if [ $? -ne 0 ]; then
  echo "❌ Frontend build failed for ${app.name}. Commit aborted."
  exit 1
fi
`);
    } else {
      buildBlocks.push(`
echo "Building ${app.kind} app (${app.name})..."
pnpm --filter ${app.name} build
if [ $? -ne 0 ]; then
  echo "❌ Build failed for ${app.name}. Commit aborted."
  exit 1
fi
`);
    }
  }

  return `echo "Removing .gitkeep files from directories that now have real files..."
git ls-files | grep -E '(^|/)\\.gitkeep$' | while IFS= read -r keep; do
  [ -z "$keep" ] && continue
  dir=$(dirname "$keep")
  extra=$(find "$dir" -mindepth 1 -maxdepth 1 ! -name '.gitkeep' -print -quit)
  if [ -n "$extra" ]; then
    git rm -q -- "$keep"
  fi
done

echo "Applying Prettier..."
pnpm exec lint-staged

STAGED_FILES="$(git diff --cached --name-only)"

MANIFEST_CHANGED=0
${manifestChecks}

if [ "$MANIFEST_CHANGED" -eq 1 ]; then
  if ! echo "$STAGED_FILES" | grep -qx 'pnpm-lock.yaml'; then
    echo "❌ A package.json or pnpm-workspace.yaml is staged but pnpm-lock.yaml is not."
    echo "   Run \`pnpm install\`, stage pnpm-lock.yaml, then commit both."
    exit 1
  fi
fi

echo "Verifying pnpm-lock.yaml is in sync (pnpm equivalent of npm ci)..."
pnpm run check:lockfile
LOCKFILE_STATUS=$?
if [ $LOCKFILE_STATUS -ne 0 ]; then
  echo "❌ pnpm-lock.yaml is out of sync (CI frozen-lockfile install would fail)."
  echo "   Run \`pnpm install\`, stage pnpm-lock.yaml, then commit again."
  exit 1
fi
${prismaBlock}
echo "Running typecheck..."
pnpm typecheck
TSC_STATUS=$?
if [ $TSC_STATUS -ne 0 ]; then
  echo "❌ Typecheck failed. Commit aborted."
  exit 1
fi
${buildBlocks.join("")}
echo "✅ Lockfile, typecheck, and builds passed. Proceeding with commit."
`;
}

export function workspacePostMergeHook(options: WorkspaceHookOptions): string {
  const prismaApps = options.apps.filter(
    (app) => app.kind === "nest" && app.selectedAddons.includes("prisma"),
  );

  const prismaBlock =
    prismaApps.length === 0
      ? ""
      : `
${prismaApps
  .map(
    (app) => `
needs_prisma_${app.name.replace(/[^a-zA-Z0-9]/g, "_")}=0

if echo "$CHANGED" | grep -qE '^apps/${app.name}/(package.json|prisma/|prisma.config.ts)|^pnpm-lock.yaml$|^package.json$'; then
  needs_prisma_${app.name.replace(/[^a-zA-Z0-9]/g, "_")}=1
fi

if [ -z "$CHANGED" ] || [ "$needs_prisma_${app.name.replace(/[^a-zA-Z0-9]/g, "_")}" -eq 1 ]; then
  echo "🔄 Post-merge: generating Prisma client for ${app.name}..."
  pnpm --filter ${app.name} exec prisma generate
  if [ $? -ne 0 ]; then
    echo "❌ Prisma generate failed for ${app.name}."
    exit 1
  fi
  echo "✅ Prisma client regenerated for ${app.name}."
fi
`,
  )
  .join("")}
`;

  return `CHANGED="$(git diff --name-only ORIG_HEAD HEAD 2>/dev/null || true)"

echo "🔄 Post-merge: installing workspace dependencies..."
pnpm install
if [ $? -ne 0 ]; then
  echo "❌ pnpm install failed."
  exit 1
fi
${prismaBlock}
echo "✅ Post-merge complete."
`;
}

export function workspaceCommitMsgHook(): string {
  return `commit_msg_file="$1"
commit_msg=$(cat "$commit_msg_file")

today=$(date +"%Y-%m-%d")

if ! echo "$commit_msg" | grep -Eq '^#[0-9]+ .+'; then
  echo "❌ Invalid commit message format."
  echo "Commit must start with an issue number."
  echo "Example:"
  echo "  #123 Fix table scroll bug"
  exit 1
fi

commit_msg=$(echo "$commit_msg" | sed -E 's/ - (19|20)[0-9]{2}-[0-9]{2}-[0-9]{2}$//')
printf "%s - %s\\n" "$commit_msg" "$today" > "$commit_msg_file"

echo "✅ Commit message updated with date: $today"
`;
}
