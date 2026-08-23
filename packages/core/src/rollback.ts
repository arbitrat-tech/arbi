import { rm } from "node:fs/promises";
import { GeneratorError } from "./errors.js";

export async function rollbackIfCreated(
  projectRoot: string,
  createdByGenerator: boolean,
  error: unknown,
): Promise<never> {
  if (createdByGenerator) {
    await rm(projectRoot, { recursive: true, force: true });
  }
  if (error instanceof GeneratorError) {
    throw error;
  }
  throw new GeneratorError({
    message: error instanceof Error ? error.message : String(error),
    operation: "generate",
    projectPath: projectRoot,
    cause: error,
  });
}
