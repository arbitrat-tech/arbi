import type { PackageManagerName } from "./types.js";
import type { CommandRunner } from "./process.js";

export interface PackageManager {
  readonly name: PackageManagerName;
  install(cwd: string): Promise<void>;
  exec(cwd: string, command: string, args: readonly string[]): Promise<void>;
}

export class NpmPackageManager implements PackageManager {
  readonly name: PackageManagerName = "npm";

  constructor(private readonly runner: CommandRunner) {}

  async install(cwd: string): Promise<void> {
    await this.runner.run("npm", ["install"], { cwd });
  }

  async exec(cwd: string, command: string, args: readonly string[]): Promise<void> {
    await this.runner.run("npx", ["--yes", command, ...args], { cwd });
  }
}

export class PnpmPackageManager implements PackageManager {
  readonly name: PackageManagerName = "pnpm";

  constructor(private readonly runner: CommandRunner) {}

  async install(cwd: string): Promise<void> {
    await this.runner.run("pnpm", ["install"], { cwd });
  }

  async exec(cwd: string, command: string, args: readonly string[]): Promise<void> {
    await this.runner.run("pnpm", ["dlx", command, ...args], { cwd });
  }
}

export function createPackageManager(
  name: PackageManagerName,
  runner: CommandRunner,
): PackageManager {
  return name === "pnpm" ? new PnpmPackageManager(runner) : new NpmPackageManager(runner);
}
