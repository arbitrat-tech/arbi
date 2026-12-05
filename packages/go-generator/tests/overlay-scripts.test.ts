import { describe, expect, it } from "vitest";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { FileSystemService, PackageJsonManager } from "@arbitrat/core";
import { applyGoOverlay } from "../src/overlay.js";
import { applyGoAddons } from "../src/addons.js";
import type { GoHttpFramework } from "../src/types.js";

async function scaffold(framework: GoHttpFramework, dir: string): Promise<void> {
  const filesystem = new FileSystemService(dir);
  const packageJson = new PackageJsonManager({
    name: "api",
    private: true,
    version: "0.0.1",
    scripts: {},
  });

  await applyGoOverlay({
    filesystem,
    packageJson,
    projectName: "api",
    modulePath: "github.com/arbitrat/demo/api",
    port: 3001,
    httpFramework: framework,
    skipHusky: true,
  });
  await applyGoAddons({
    filesystem,
    packageJson,
    selectedAddons: ["sqlc", "test"],
    modulePath: "github.com/arbitrat/demo/api",
    port: 3001,
  });
  await packageJson.save(filesystem);
}

describe("go generator overlay", () => {
  it("writes Infisical-wrapped lifecycle scripts and a chi scaffold", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "arbi-go-chi-"));
    try {
      await scaffold("chi", dir);

      const raw = await readFile(path.join(dir, "package.json"), "utf8");
      const pkg = JSON.parse(raw) as { scripts: Record<string, string> };
      expect(pkg.scripts["start:dev"]).toContain("infisical run");
      expect(pkg.scripts["start:dev"]).toContain("go run ./cmd/server");
      expect(pkg.scripts.build).toContain("go build");
      expect(pkg.scripts.typecheck).toContain("go vet");
      expect(pkg.scripts["sqlc:generate"]).toContain("sqlc");
      expect(pkg.scripts["db:migrate"]).toContain("migrate");

      const main = await readFile(path.join(dir, "cmd/server/main.go"), "utf8");
      expect(main).toContain("github.com/arbitrat/demo/api/internal/httpserver");
      expect(main).toContain("3001");

      const goMod = await readFile(path.join(dir, "go.mod"), "utf8");
      expect(goMod).toContain("github.com/go-chi/chi/v5");

      const router = await readFile(path.join(dir, "internal/httpserver/router.go"), "utf8");
      expect(router).toContain("chi.NewRouter");

      const schema = await readFile(path.join(dir, "sql/schema/001_users.sql"), "utf8");
      expect(schema).toContain("CREATE TABLE");

      for (const doc of ["CACHING.md", "CHANGELOG.md", "ENVIRONMENT.md"]) {
        const body = await readFile(path.join(dir, "docs", doc), "utf8");
        expect(body.length).toBeGreaterThan(20);
      }
      expect(await readFile(path.join(dir, "docs/ENVIRONMENT.md"), "utf8")).toContain("PORT");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("writes a gin scaffold with the same sqlc add-on surface", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "arbi-go-gin-"));
    try {
      await scaffold("gin", dir);

      const goMod = await readFile(path.join(dir, "go.mod"), "utf8");
      expect(goMod).toContain("github.com/gin-gonic/gin");

      const router = await readFile(path.join(dir, "internal/httpserver/router.go"), "utf8");
      expect(router).toContain("gin.New");
      expect(router).toContain("handler.Register");

      const handler = await readFile(path.join(dir, "internal/modules/users/handler.go"), "utf8");
      expect(handler).toContain("github.com/gin-gonic/gin");
      expect(handler).toContain("func (h *Handler) Register");

      const readme = await readFile(path.join(dir, "README.md"), "utf8");
      expect(readme).toContain("Go (gin)");

      const pkg = JSON.parse(await readFile(path.join(dir, "package.json"), "utf8")) as {
        scripts: Record<string, string>;
      };
      expect(pkg.scripts["sqlc:generate"]).toContain("sqlc");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
