import path from "node:path";
import { fileURLToPath } from "node:url";

export function templatesRoot(): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const fromDist = path.resolve(here, "../../templates");
  return fromDist;
}

export function templatePath(...segments: string[]): string {
  return path.join(templatesRoot(), ...segments);
}
