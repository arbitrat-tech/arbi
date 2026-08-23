import {
  DocumentationManager,
  FileSystemService,
  PackageJsonManager,
  createPackageManager,
  type CommandRunner,
  type CssStrategy,
  type GeneratorContext,
  type PackageManagerName,
} from "@arbitrat/core";
import { templatesRoot } from "./paths.js";

export async function createGeneratorContext(options: {
  projectRoot: string;
  projectName: string;
  cssStrategy: CssStrategy;
  selectedAddons: string[];
  runner: CommandRunner;
  packageManagerName?: PackageManagerName;
}): Promise<GeneratorContext> {
  const filesystem = new FileSystemService(options.projectRoot);
  const packageJson = await PackageJsonManager.load(filesystem);
  const documentation = new DocumentationManager(filesystem);
  const packageManagerName = options.packageManagerName ?? "npm";
  const packageManager = createPackageManager(packageManagerName, options.runner);

  return {
    projectRoot: options.projectRoot,
    projectName: options.projectName,
    packageManager,
    packageManagerName,
    cssStrategy: options.cssStrategy,
    selectedAddons: options.selectedAddons,
    addonConfig: {},
    filesystem,
    runner: options.runner,
    packageJson,
    documentation,
    templatesRoot: templatesRoot(),
  };
}
