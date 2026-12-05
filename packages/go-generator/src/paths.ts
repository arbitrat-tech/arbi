import path from "node:path";
import { fileURLToPath } from "node:url";

export function goTemplatesRoot(): string {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../templates");
}

export function goTemplatePath(...segments: string[]): string {
  return path.join(goTemplatesRoot(), ...segments);
}
