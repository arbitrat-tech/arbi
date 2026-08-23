import type { CssStrategy, PackageManagerName } from "./types.js";
import type { DocumentationManager } from "./documentation.js";
import type { FileSystemService } from "./filesystem.js";
import type { PackageJsonManager } from "./package-json.js";
import type { PackageManager } from "./package-manager.js";
import type { CommandRunner } from "./process.js";

export interface GeneratorContext {
  projectRoot: string;
  projectName: string;
  packageManager: PackageManager;
  packageManagerName: PackageManagerName;
  cssStrategy?: CssStrategy;
  selectedAddons: string[];
  addonConfig: Record<string, Record<string, unknown>>;
  filesystem: FileSystemService;
  runner: CommandRunner;
  packageJson: PackageJsonManager;
  documentation: DocumentationManager;
  templatesRoot: string;
}
