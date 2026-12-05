import {
  CommandRunner,
  GeneratorError,
  generatePrismaClient,
  pathExists,
  resolveAddonOrder,
  rollbackIfCreated,
  sanitizeProjectName,
  type CssStrategy,
  type PackageManagerName,
} from "@arbitrat/core";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { createAddonsRegistry } from "../addons/index.js";
import { createGeneratorContext } from "./context-factory.js";
import { createNextApp } from "./create-next-app.js";
import { applyBaseOverlay, configureHusky } from "./overlay.js";
import { wrapNextConfigWithSentry } from "./sentry.js";
import { applyAddonDocumentationAsync } from "./write-addon-docs.js";

export interface GenerateNextOptions {
  projectName: string;
  targetDir: string;
  cssStrategy: CssStrategy;
  selectedAddons: string[];
  addonConfig?: Record<string, Record<string, unknown>>;
  port?: number;
  packageManager?: PackageManagerName;
  skipGit?: boolean;
  skipHusky?: boolean;
  skipInstall?: boolean;
}

export async function generateNextApp(options: GenerateNextOptions): Promise<void> {
  const projectName = sanitizeProjectName(options.projectName);
  const projectRoot = path.resolve(options.targetDir);
  const existed = await pathExists(projectRoot);
  const createdByGenerator = !existed;
  const packageManagerName = options.packageManager ?? "npm";
  const runner = new CommandRunner();

  try {
    if (existed) {
      throw new GeneratorError({
        message: `Target directory already exists: ${projectRoot}`,
        operation: "validate-path",
        projectPath: projectRoot,
        remediation: "Choose a new directory name or remove the existing folder.",
      });
    }

    await mkdir(path.dirname(projectRoot), { recursive: true });

    await createNextApp({
      runner,
      projectRoot,
      cssStrategy: options.cssStrategy,
      packageManager: packageManagerName,
      skipInstall: options.skipInstall === true,
    });

    const ctx = await createGeneratorContext({
      projectRoot,
      projectName,
      cssStrategy: options.cssStrategy,
      selectedAddons: options.selectedAddons,
      runner,
      packageManagerName,
    });
    ctx.addonConfig = options.addonConfig ?? {};

    await applyBaseOverlay(ctx, {
      skipHusky: options.skipHusky === true,
      port: options.port ?? 3000,
    });

    const registry = createAddonsRegistry();
    const ordered = resolveAddonOrder(registry, options.selectedAddons);

    for (const addon of ordered) {
      if (addon.prompts && !ctx.addonConfig[addon.id]) {
        ctx.addonConfig[addon.id] = await addon.prompts(ctx);
      }
      if (addon.validate) {
        await addon.validate(ctx);
      }
      await addon.apply(ctx);
      await applyAddonDocumentationAsync(ctx, addon);
    }

    if (options.selectedAddons.includes("sentry")) {
      await wrapNextConfigWithSentry(ctx);
    }

    await ctx.packageJson.save(ctx.filesystem);

    if (!options.skipInstall) {
      await ctx.packageManager.install(ctx.projectRoot);
      if (options.selectedAddons.includes("prisma")) {
        await generatePrismaClient(ctx.runner, ctx.projectRoot);
      }
    }
    if (!options.skipGit) {
      await ctx.runner.run("git", ["init"], { cwd: ctx.projectRoot });
    }
    if (!options.skipHusky) {
      await configureHusky(ctx);
      await ctx.runner.run("git", ["config", "core.hooksPath", ".husky/_"], {
        cwd: ctx.projectRoot,
      });
    }
  } catch (error) {
    await rollbackIfCreated(projectRoot, createdByGenerator, error);
  }
}

export { createAddonsRegistry };
