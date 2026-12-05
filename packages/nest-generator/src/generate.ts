import {
  CommandRunner,
  FileSystemService,
  GeneratorError,
  PackageJsonManager,
  createPackageManager,
  generatePrismaClient,
  pathExists,
  rollbackIfCreated,
  sanitizeProjectName,
  toPackageName,
  type PackageManagerName,
} from "@arbitrat/core";
import { mkdir, readdir, rename, rm } from "node:fs/promises";
import path from "node:path";
import { applyNestAddons } from "./addons.js";
import { applyNestOverlay } from "./overlay.js";

export interface GenerateNestOptions {
  projectName: string;
  targetDir: string;
  selectedAddons: string[];
  port?: number;
  packageManager?: PackageManagerName;
  skipGit?: boolean;
  skipHusky?: boolean;
  skipInstall?: boolean;
  contractsPackage?: string;
}

export async function generateNestApp(options: GenerateNestOptions): Promise<void> {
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

    const parentDir = path.dirname(projectRoot);
    const directoryName = path.basename(projectRoot);
    await mkdir(parentDir, { recursive: true });

    const nestArgs = [
      "--yes",
      "--package=@nestjs/cli@11",
      "--",
      "nest",
      "new",
      toPackageName(projectName),
      "--directory",
      directoryName,
      "--skip-git",
      "--package-manager",
      packageManagerName,
      "--language",
      "ts",
      "--strict",
    ];
    if (options.skipInstall) {
      nestArgs.push("--skip-install");
    }

    await runner.run("npx", nestArgs, { cwd: parentDir });
    await hoistNestedNestApp(projectRoot, toPackageName(projectName));

    const filesystem = new FileSystemService(projectRoot);
    if (!(await filesystem.exists("package.json"))) {
      throw new GeneratorError({
        message: `Nest CLI did not create package.json in ${projectRoot}`,
        operation: "generate-nest",
        projectPath: projectRoot,
        remediation:
          "Retry with a network connection so npx can run @nestjs/cli. The API folder must be created with a relative --directory.",
      });
    }
    const packageJson = await PackageJsonManager.load(filesystem);
    packageJson.setName(toPackageName(projectName));
    const packageManager = createPackageManager(packageManagerName, runner);

    await applyNestOverlay({
      filesystem,
      packageJson,
      projectName,
      packageManagerName,
      port: options.port ?? 3001,
      skipHusky: options.skipHusky === true,
      contractsPackage: options.contractsPackage,
    });

    await applyNestAddons({
      filesystem,
      packageJson,
      selectedAddons: options.selectedAddons,
      projectName,
    });

    await packageJson.save(filesystem);

    if (!options.skipInstall) {
      await packageManager.install(projectRoot);
      if (options.selectedAddons.includes("prisma")) {
        await generatePrismaClient(runner, projectRoot);
      }
    }
    if (!options.skipGit) {
      await runner.run("git", ["init"], { cwd: projectRoot });
    }
  } catch (error) {
    await rollbackIfCreated(projectRoot, createdByGenerator, error);
  }
}

async function hoistNestedNestApp(projectRoot: string, packageName: string): Promise<void> {
  if (await pathExists(path.join(projectRoot, "package.json"))) {
    return;
  }
  const nested = path.join(projectRoot, packageName);
  if (!(await pathExists(path.join(nested, "package.json")))) {
    return;
  }
  await mkdir(projectRoot, { recursive: true });
  const entries = await readdir(nested);
  for (const entry of entries) {
    await rename(path.join(nested, entry), path.join(projectRoot, entry));
  }
  await rm(nested, { recursive: true, force: true });
}
