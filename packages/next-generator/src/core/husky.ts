export const GITKEEP_NOTE =
  "don't worry. this will be deleted when something valuable is inside this directory.\n";

export function commitMsgHook(): string {
  return `commit_msg_file="$1"
commit_msg=$(cat "$commit_msg_file")

today=$(date +"%Y-%m-%d")

# Require only: #<issue-number> <message>
if ! echo "$commit_msg" | grep -Eq '^#[0-9]+ .+'; then
  echo "❌ Invalid commit message format."
  echo "Commit must start with an issue number."
  echo "Example:"
  echo "  #123 Fix table scroll bug"
  exit 1
fi

# Remove any previously appended date (useful for amend/reword)
commit_msg=$(echo "$commit_msg" | sed -E 's/ - (19|20)[0-9]{2}-[0-9]{2}-[0-9]{2}$//')

# Append today's date
printf "%s - %s\\n" "$commit_msg" "$today" > "$commit_msg_file"

echo "✅ Commit message updated with date: $today"
`;
}

export function gitkeepCleanupHook(): string {
  return `echo "Removing .gitkeep files from directories that now have real files..."
git ls-files | grep -E '(^|/)\\.gitkeep$' | while IFS= read -r keep; do
  [ -z "$keep" ] && continue
  dir=$(dirname "$keep")
  extra=$(find "$dir" -mindepth 1 -maxdepth 1 ! -name '.gitkeep' -print -quit)
  if [ -n "$extra" ]; then
    git rm -q -- "$keep"
  fi
done
`;
}

export function preCommitHook(): string {
  return `${gitkeepCleanupHook()}
echo "Applying Prettier..."
npx lint-staged

# Catch the same package.json / package-lock.json mismatch that breaks CI \`npm ci\`
# before an incomplete lockfile can be committed.
STAGED_FILES="$(git diff --cached --name-only)"

if echo "$STAGED_FILES" | grep -qx 'package.json'; then
  if ! echo "$STAGED_FILES" | grep -qx 'package-lock.json'; then
    echo "❌ package.json is staged but package-lock.json is not."
    echo "   Run \`npm install\`, stage package-lock.json, then commit both."
    exit 1
  fi
fi

echo "Verifying package-lock.json is in sync with package.json..."
npm run check:lockfile
LOCKFILE_STATUS=$?
if [ $LOCKFILE_STATUS -ne 0 ]; then
  echo "❌ package-lock.json is out of sync (npm ci would fail in CI)."
  echo "   Run \`npm install\`, stage package-lock.json, then commit again."
  exit 1
fi

echo "Running TypeScript check..."
npx tsc --noEmit

TSC_STATUS=$?
if [ $TSC_STATUS -ne 0 ]; then
  echo "❌ TypeScript check failed. Commit aborted."
  exit 1
fi

echo "Running build..."
npm run build

BUILD_STATUS=$?
if [ $BUILD_STATUS -ne 0 ]; then
  echo "❌ Build failed. Commit aborted."
  exit 1
fi

echo "✅ Build passed. Proceeding with commit."
`;
}

export function postMergeHook(options: { prisma: boolean }): string {
  const prismaBlock = options.prisma
    ? `
echo "🔄 Post-merge: Generating Prisma client..."
npx prisma generate

if [ $? -ne 0 ]; then
  echo "❌ Prisma generate failed!"
  exit 1
fi

echo "✅ Prisma client generated successfully."
`
    : "";

  return `echo "🔄 Post-merge: Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
  echo "❌ npm install failed!"
  exit 1
fi
${prismaBlock}`;
}
