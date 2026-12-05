import { describe, expect, it } from "vitest";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { FileSystemService, PackageJsonManager } from "@arbitrat/core";
import { applyNestOverlay } from "../src/overlay.js";

describe("nest overlay docs", () => {
  it("writes caching, changelog, and environment docs", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "arbi-nest-docs-"));
    try {
      await writeFile(
        path.join(dir, "package.json"),
        JSON.stringify({ name: "api", scripts: {} }, null, 2),
      );
      const filesystem = new FileSystemService(dir);
      const packageJson = await PackageJsonManager.load(filesystem);

      await applyNestOverlay({
        filesystem,
        packageJson,
        projectName: "api",
        packageManagerName: "npm",
        port: 3001,
        skipHusky: true,
      });

      for (const doc of ["CACHING.md", "CHANGELOG.md", "ENVIRONMENT.md"]) {
        const body = await readFile(path.join(dir, "docs", doc), "utf8");
        expect(body.length).toBeGreaterThan(20);
      }
      const env = await readFile(path.join(dir, "docs/ENVIRONMENT.md"), "utf8");
      expect(env).toContain("INFISICAL_TOKEN");
      expect(env).toContain("3001");

      const contributing = await readFile(path.join(dir, "CONTRIBUTING.md"), "utf8");
      expect(contributing).toContain("docs/CACHING.md");
      expect(contributing).toContain("docs/CHANGELOG.md");
      expect(contributing).toContain("docs/ENVIRONMENT.md");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
