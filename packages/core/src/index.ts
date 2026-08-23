export type {
  AddonDocumentation,
  AddonId,
  CssStrategy,
  PackageJson,
  PackageManagerName,
} from "./types.js";
export type { Addon } from "./addon.js";
export { AddonRegistry } from "./addon.js";
export { resolveAddonOrder } from "./resolver.js";
export type { GeneratorContext } from "./context.js";
export { GeneratorError } from "./errors.js";
export { FileSystemService, pathExists } from "./filesystem.js";
export { CommandRunner } from "./process.js";
export type { RunOptions } from "./process.js";
export { sanitizeProjectName, toPackageName } from "./names.js";
export { rollbackIfCreated } from "./rollback.js";
export { ScriptManager, wrapScript, INFISICAL_PREFIX } from "./script-manager.js";
export { PackageJsonManager } from "./package-json.js";
export {
  NpmPackageManager,
  PnpmPackageManager,
  createPackageManager,
} from "./package-manager.js";
export type { PackageManager } from "./package-manager.js";
export {
  DocumentationManager,
  generatedSection,
  upsertGeneratedSection,
  upsertNamedRegion,
  STACK_START,
  STACK_END,
} from "./documentation.js";
export { PRISMA_VERSION, PRISMA_SCHEMA, PRISMA_CONFIG, generatePrismaClient } from "./prisma-scaffold.js";
