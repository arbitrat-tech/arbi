import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CommandRunner,
  DocumentationManager,
  FileSystemService,
  NpmPackageManager,
  PackageJsonManager,
  type GeneratorContext,
} from "@arbitrat/core";
import { i18nAddon } from "../src/addons/i18n.js";
import { applyBaseOverlay } from "../src/core/overlay.js";

async function makeCtx(root: string, cssStrategy: "tailwind" | "css-modules"): Promise<GeneratorContext> {
  const filesystem = new FileSystemService(root);
  await writeFile(path.join(root, "package.json"), JSON.stringify({ name: "tmp", scripts: {} }, null, 2));
  await mkdir(path.join(root, "app"), { recursive: true });
  await writeFile(path.join(root, "app/globals.css"), "body{}\n");
  await writeFile(path.join(root, "app/page.tsx"), "export default function Page(){return null}\n");
  await writeFile(path.join(root, "app/page.module.css"), ".root{}\n");
  const runner = new CommandRunner();
  return {
    projectRoot: root,
    projectName: "tmp",
    packageManager: new NpmPackageManager(runner),
    packageManagerName: "npm",
    cssStrategy,
    selectedAddons: ["i18n"],
    addonConfig: { i18n: { locales: "en,es", defaultLocale: "en" } },
    filesystem,
    runner,
    packageJson: await PackageJsonManager.load(filesystem),
    documentation: new DocumentationManager(filesystem),
    templatesRoot: path.join(root, "templates"),
  };
}

describe("next overlay css + i18n", () => {
  it("does not copy CSS modules when Tailwind is selected", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "arbi-tw-"));
    try {
      const ctx = await makeCtx(root, "tailwind");
      await applyBaseOverlay(ctx, { skipHusky: true });
      expect(await ctx.filesystem.exists("app/page.module.css")).toBe(false);
      expect(await ctx.filesystem.exists("components/wrapper/page-wrapper.module.css")).toBe(false);
      const page = await ctx.filesystem.read("app/page.tsx");
      expect(page).not.toContain("page.module.css");
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("moves pages under app/[locale] when i18n is applied", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "arbi-i18n-"));
    try {
      const ctx = await makeCtx(root, "css-modules");
      await applyBaseOverlay(ctx, { skipHusky: true });
      await i18nAddon.apply(ctx);
      expect(await ctx.filesystem.exists("app/[locale]/page.tsx")).toBe(true);
      expect(await ctx.filesystem.exists("app/page.tsx")).toBe(false);
      const localeLayout = await ctx.filesystem.read("app/[locale]/layout.tsx");
      expect(localeLayout).toContain("params: Promise<{ locale: string }>");
      expect(localeLayout).not.toContain("globals.css");
      expect(await ctx.filesystem.exists("app/api/health/route.ts")).toBe(true);
      const rootLayout = await ctx.filesystem.read("app/layout.tsx");
      expect(rootLayout).toContain('import "./globals.css"');
      expect(rootLayout).toContain("<html");
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
