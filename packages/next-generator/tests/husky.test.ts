import { describe, expect, it } from "vitest";
import { GITKEEP_NOTE, commitMsgHook, postMergeHook, preCommitHook } from "../src/core/husky.js";

describe("husky hooks", () => {
  it("requires issue-number commit messages and appends a date", () => {
    const hook = commitMsgHook();
    expect(hook).toContain("^#[0-9]+ .+");
    expect(hook).toContain("#123 Fix table scroll bug");
    expect(hook).toContain('date +"%Y-%m-%d"');
  });

  it("runs prettier, lockfile checks, tsc, and build on pre-commit", () => {
    const hook = preCommitHook();
    expect(hook).toContain("npx lint-staged");
    expect(hook).toContain(".gitkeep");
    expect(hook).toContain("package-lock.json");
    expect(hook).toContain("npm run check:lockfile");
    expect(hook).toContain("npx tsc --noEmit");
    expect(hook).toContain("npm run build");
  });

  it("documents .gitkeep cleanup on pre-commit", () => {
    expect(GITKEEP_NOTE).toContain("don't worry");
    expect(preCommitHook()).toContain("git rm -q -- \"$keep\"");
  });

  it("runs prisma generate after merge only when Prisma is enabled", () => {
    expect(postMergeHook({ prisma: false })).not.toContain("prisma generate");
    expect(postMergeHook({ prisma: true })).toContain("npx prisma generate");
    expect(postMergeHook({ prisma: true })).toContain("npm install");
  });
});
