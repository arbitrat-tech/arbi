export interface WorkspaceHookOptions {
  contractsFilter: string;
  hasPrisma: boolean;
}

export function workspaceRootScripts(options: WorkspaceHookOptions): Record<string, string> {
  const { contractsFilter, hasPrisma } = options;
  const scripts: Record<string, string> = {
    prepare: "husky",
    "dev:web": "pnpm --filter web dev",
    "dev:api": "pnpm --filter api start:dev",
    "start:web": "pnpm --filter web start",
    "start:api": "pnpm --filter api start",
    build: `pnpm --filter ${contractsFilter} build && pnpm --filter web build && pnpm --filter api build`,
    "build:contracts": `pnpm --filter ${contractsFilter} build`,
    "build:web": "pnpm --filter web build",
    "build:web:ci": "pnpm --filter web build:ci",
    "build:api": `pnpm --filter ${contractsFilter} build && pnpm --filter api build`,
    "lint:web": "pnpm --filter web lint",
    "lint:api": "pnpm --filter api lint",
    typecheck: `pnpm --filter ${contractsFilter} typecheck && pnpm --filter web typecheck && pnpm --filter api typecheck`,
    "typecheck:web": "pnpm --filter web typecheck",
    "typecheck:api": "pnpm --filter api typecheck",
    "check:lockfile": "pnpm install --frozen-lockfile --ignore-scripts",
    "test:api": "pnpm --filter api test",
  };
  if (hasPrisma) {
    scripts["prisma:generate"] = "pnpm --filter api prisma:generate";
    scripts["prisma:migrate"] = "pnpm --filter api prisma:migrate";
  }
  return scripts;
}

export function workspacePreCommitHook(options: WorkspaceHookOptions): string {
  const prismaBlock = options.hasPrisma
    ? `
echo "Generating Prisma Client for typecheck..."
pnpm prisma:generate
if [ $? -ne 0 ]; then
  echo "❌ prisma generate failed. Commit aborted."
  exit 1
fi
`
    : "";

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
echo "$STAGED_FILES" | grep -qx 'package.json' && MANIFEST_CHANGED=1
echo "$STAGED_FILES" | grep -qx 'pnpm-workspace.yaml' && MANIFEST_CHANGED=1
echo "$STAGED_FILES" | grep -qx 'apps/web/package.json' && MANIFEST_CHANGED=1
echo "$STAGED_FILES" | grep -qx 'apps/api/package.json' && MANIFEST_CHANGED=1
echo "$STAGED_FILES" | grep -qx 'packages/contracts/package.json' && MANIFEST_CHANGED=1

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
echo "Running TypeScript check (tsc --noEmit)..."
pnpm typecheck
TSC_STATUS=$?
if [ $TSC_STATUS -ne 0 ]; then
  echo "❌ TypeScript check failed. Commit aborted."
  exit 1
fi

echo "Building shared contracts..."
pnpm --filter ${options.contractsFilter} build
if [ $? -ne 0 ]; then
  echo "❌ ${options.contractsFilter} build failed. Commit aborted."
  exit 1
fi

echo "Building frontend (web)..."
pnpm --filter web build:ci
if [ $? -ne 0 ]; then
  echo "❌ Frontend build failed. Commit aborted."
  exit 1
fi

echo "Building backend (api)..."
pnpm --filter api build
if [ $? -ne 0 ]; then
  echo "❌ Backend build failed. Commit aborted."
  exit 1
fi

echo "✅ Lockfile, typecheck, and builds passed. Proceeding with commit."
`;
}

export function workspacePostMergeHook(options: WorkspaceHookOptions): string {
  const prismaBlock = options.hasPrisma
    ? `
needs_api_prisma=0

if echo "$CHANGED" | grep -qE '^apps/api/(package.json|prisma/|prisma.config.ts)|^pnpm-lock.yaml$|^package.json$'; then
  needs_api_prisma=1
fi

# Always regenerate Prisma when lockfile or API package/schema changed; also after a full merge with unknown diff.
if [ -z "$CHANGED" ] || [ "$needs_api_prisma" -eq 1 ]; then
  echo "🔄 Post-merge: generating Prisma client for api..."
  pnpm --filter api exec prisma generate
  if [ $? -ne 0 ]; then
    echo "❌ Prisma generate failed."
    exit 1
  fi
  echo "✅ Prisma client regenerated."
fi
`
    : "";

  return `CHANGED="$(git diff --name-only ORIG_HEAD HEAD 2>/dev/null || true)"

echo "🔄 Post-merge: installing workspace dependencies..."
pnpm install
if [ $? -ne 0 ]; then
  echo "❌ pnpm install failed."
  exit 1
fi

needs_web_install=0

if echo "$CHANGED" | grep -qE '^apps/web/package.json$|^pnpm-lock.yaml$|^pnpm-workspace.yaml$|^package.json$'; then
  needs_web_install=1
fi
${prismaBlock}
if [ "$needs_web_install" -eq 1 ]; then
  echo "✅ Web package lock/install paths were part of this merge; workspace install already ran."
fi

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
