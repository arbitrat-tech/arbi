import { execa, type Result } from "execa";
import { GeneratorError } from "./errors.js";

export interface RunOptions {
  cwd: string;
  env?: NodeJS.ProcessEnv;
}

export class CommandRunner {
  async run(file: string, args: readonly string[], options: RunOptions): Promise<Result> {
    try {
      const execaOptions: { cwd: string; stdio: "pipe"; env?: NodeJS.ProcessEnv } = {
        cwd: options.cwd,
        stdio: "pipe",
      };
      if (options.env !== undefined) {
        execaOptions.env = options.env;
      }
      return await execa(file, args, execaOptions);
    } catch (error) {
      const failed = error as {
        shortMessage?: string;
        stdout?: string;
        stderr?: string;
        message: string;
      };
      const payload: {
        message: string;
        operation: string;
        projectPath: string;
        command: string;
        cause: unknown;
        stdout?: string;
        stderr?: string;
      } = {
        message: failed.shortMessage ?? failed.message,
        operation: "command",
        projectPath: options.cwd,
        command: [file, ...args].join(" "),
        cause: error,
      };
      if (failed.stdout !== undefined) payload.stdout = failed.stdout;
      if (failed.stderr !== undefined) payload.stderr = failed.stderr;
      throw new GeneratorError(payload);
    }
  }
}
