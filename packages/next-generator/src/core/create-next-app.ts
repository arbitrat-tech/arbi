import { GeneratorError, type CommandRunner, type CssStrategy, type PackageManagerName } from "@arbitrat/core";

export async function createNextApp(options: {
  runner: CommandRunner;
  projectRoot: string;
  cssStrategy: CssStrategy;
  packageManager?: PackageManagerName;
  skipInstall?: boolean;
}): Promise<void> {
  const cssFlag = options.cssStrategy === "tailwind" ? "--tailwind" : "--no-tailwind";
  const pkg = options.packageManager === "pnpm" ? "--use-pnpm" : "--use-npm";
  const args = [
    "--yes",
    "create-next-app@latest",
    options.projectRoot,
    "--ts",
    "--app",
    "--eslint",
    "--no-src-dir",
    "--import-alias",
    "@/*",
    pkg,
    "--disable-git",
    "--no-agents-md",
    cssFlag,
  ];
  if (options.skipInstall) {
    args.push("--skip-install");
  }

  try {
    await options.runner.run("npx", args, { cwd: process.cwd() });
  } catch (error) {
    if (error instanceof GeneratorError) {
      throw new GeneratorError({
        message: error.message,
        operation: "create-next-app",
        projectPath: options.projectRoot,
        remediation:
          "Ensure Node.js 20+ is installed and npx can reach the npm registry. Retry with a network connection.",
        cause: error,
      });
    }
    throw error;
  }
}
