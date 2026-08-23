import path from "node:path";
import { fileURLToPath } from "node:url";

export function nestTemplatesRoot(): string {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../templates");
}

export function nestTemplatePath(...segments: string[]): string {
  return path.join(nestTemplatesRoot(), ...segments);
}
