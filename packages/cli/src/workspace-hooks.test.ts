import { describe, expect, it } from "vitest";
import {
  workspacePostMergeHook,
  workspacePreCommitHook,
  workspaceRootScripts,
} from "./workspace-hooks.js";

const options = {
  contractsFilter: "@demo/contracts",
  apps: [
    { name: "web", kind: "next" as const, selectedAddons: [] },
    { name: "api", kind: "nest" as const, selectedAddons: ["prisma"] },
  ],
};

describe("workspace husky and scripts", () => {
  it("adds dynamic filter scripts for each app and prisma aliases", () => {
    const withPrisma = workspaceRootScripts(options);
    expect(withPrisma.prepare).toBe("husky");
    expect(withPrisma["dev:web"]).toContain("--filter web");
    expect(withPrisma["dev:api"]).toContain("--filter api");
    expect(withPrisma["start:web"]).toBe("pnpm --filter web start");
    expect(withPrisma["start:api"]).toBe("pnpm --filter api start");
    expect(withPrisma.typecheck).toContain("@demo/contracts");
    expect(withPrisma["check:lockfile"]).toContain("--frozen-lockfile");
    expect(withPrisma["prisma:generate"]).toBe("pnpm --filter api prisma:generate");
    expect(withPrisma["prisma:migrate"]).toBe("pnpm --filter api prisma:migrate");
    expect(withPrisma["prisma:studio"]).toBeUndefined();

    const withoutPrisma = workspaceRootScripts({
      ...options,
      apps: [
        { name: "web", kind: "next", selectedAddons: [] },
        { name: "api", kind: "nest", selectedAddons: [] },
      ],
    });
    expect(withoutPrisma["prisma:generate"]).toBeUndefined();
  });

  it("emits go and sqlc filter scripts without requiring contracts", () => {
    const scripts = workspaceRootScripts({
      apps: [
        { name: "web", kind: "next", selectedAddons: [] },
        { name: "api", kind: "golang", selectedAddons: ["sqlc"] },
      ],
    });
    expect(scripts["dev:api"]).toBe("pnpm --filter api start:dev");
    expect(scripts["sqlc:generate"]).toBe("pnpm --filter api sqlc:generate");
    expect(scripts["db:migrate"]).toBe("pnpm --filter api db:migrate");
    expect(scripts.build).toContain("--filter web");
    expect(scripts.build).toContain("--filter api");
    expect(scripts["build:contracts"]).toBeUndefined();
    expect(scripts.typecheck).not.toContain("contracts");
  });

  it("runs prettier, lockfile, typecheck, and package builds on pre-commit", () => {
    const hook = workspacePreCommitHook(options);
    expect(hook).toContain("pnpm exec lint-staged");
    expect(hook).toContain("pnpm-lock.yaml");
    expect(hook).toContain("pnpm run check:lockfile");
    expect(hook).toContain("pnpm prisma:generate");
    expect(hook).toContain("pnpm typecheck");
    expect(hook).toContain("pnpm --filter @demo/contracts build");
    expect(hook).toContain("pnpm --filter web build:ci");
    expect(hook).toContain("pnpm --filter api build");
    expect(
      workspacePreCommitHook({
        ...options,
        apps: [
          { name: "web", kind: "next", selectedAddons: [] },
          { name: "api", kind: "nest", selectedAddons: [] },
        ],
      }),
    ).not.toContain("prisma:generate");
  });

  it("installs with pnpm on post-merge and regenerates Prisma only when selected", () => {
    const hook = workspacePostMergeHook(options);
    expect(hook).toContain("pnpm install");
    expect(hook).toContain("pnpm --filter api exec prisma generate");
    expect(
      workspacePostMergeHook({
        ...options,
        apps: [
          { name: "web", kind: "next", selectedAddons: [] },
          { name: "api", kind: "nest", selectedAddons: [] },
        ],
      }),
    ).not.toContain("prisma generate");
  });
});
