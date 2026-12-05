import {
  CommandRunner,
  FileSystemService,
  GeneratorError,
  PackageJsonManager,
  createPackageManager,
  pathExists,
  rollbackIfCreated,
  sanitizeProjectName,
  toPackageName,
  type PackageManagerName,
} from "@arbitrat/core";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { applyGoAddons } from "./addons.js";
import { applyGoOverlay } from "./overlay.js";
import type { GoHttpFramework } from "./types.js";

export interface GenerateGoOptions {
  projectName: string;
  targetDir: string;
  selectedAddons: string[];
  httpFramework?: GoHttpFramework;
  port?: number;
  modulePath?: string;
  packageManager?: PackageManagerName;
  skipGit?: boolean;
  skipHusky?: boolean;
  skipInstall?: boolean;
  /** Workspace root name used to build a default module path. */
  workspaceName?: string;
}

export async function generateGoApp(options: GenerateGoOptions): Promise<void> {
  const projectName = sanitizeProjectName(options.projectName);
  const projectRoot = path.resolve(options.targetDir);
  const existed = await pathExists(projectRoot);
  const createdByGenerator = !existed;
  const packageManagerName = options.packageManager ?? "npm";
  const port = options.port ?? 3001;
  const httpFramework = options.httpFramework ?? "chi";
  const runner = new CommandRunner();
  const pkgName = toPackageName(projectName);
  const workspace = options.workspaceName ? toPackageName(options.workspaceName) : pkgName;
  const modulePath =
    options.modulePath ??
    (options.workspaceName
      ? `github.com/arbitrat/${workspace}/${pkgName}`
      : `github.com/arbitrat/${pkgName}`);

  try {
    if (existed) {
      throw new GeneratorError({
        message: `Target directory already exists: ${projectRoot}`,
        operation: "validate-path",
        projectPath: projectRoot,
        remediation: "Choose a new directory name or remove the existing folder.",
      });
    }

    await ensureGoToolchain(runner, projectRoot);
    await mkdir(projectRoot, { recursive: true });

    const filesystem = new FileSystemService(projectRoot);
    const packageJson = new PackageJsonManager({
      name: pkgName,
      private: true,
      version: "0.0.1",
      scripts: {},
    });

    await applyGoOverlay({
      filesystem,
      packageJson,
      projectName,
      modulePath,
      port,
      httpFramework,
      skipHusky: options.skipHusky === true,
    });

    await applyGoAddons({
      filesystem,
      packageJson,
      selectedAddons: options.selectedAddons,
      modulePath,
      port,
    });

    await packageJson.save(filesystem);

    await runner.run("go", ["mod", "tidy"], { cwd: projectRoot });

    if (!options.skipInstall) {
      const packageManager = createPackageManager(packageManagerName, runner);
      await packageManager.install(projectRoot);
    }
    if (!options.skipGit) {
      await runner.run("git", ["init"], { cwd: projectRoot });
    }
  } catch (error) {
    await rollbackIfCreated(projectRoot, createdByGenerator, error);
  }
}

async function ensureGoToolchain(runner: CommandRunner, projectRoot: string): Promise<void> {
  try {
    await runner.run("go", ["version"], { cwd: process.cwd() });
  } catch {
    throw new GeneratorError({
      message: "Go toolchain was not found on PATH.",
      operation: "validate-go",
      projectPath: projectRoot,
      remediation: "Install Go 1.23+ from https://go.dev/dl/ and ensure `go` is available in PATH.",
    });
  }
}
