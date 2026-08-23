import type { FileSystemService } from "./filesystem.js";

const START = (id: string): string => `<!-- GENERATED:ADDON:${id.toUpperCase()}:START -->`;
const END = (id: string): string => `<!-- GENERATED:ADDON:${id.toUpperCase()}:END -->`;

export const STACK_START = "<!-- GENERATED:STACK:START -->";
export const STACK_END = "<!-- GENERATED:STACK:END -->";

export function generatedSection(id: string, body: string): string {
  return `${START(id)}\n${body.trim()}\n${END(id)}`;
}

export function upsertGeneratedSection(source: string, id: string, body: string): string {
  const start = START(id);
  const end = END(id);
  const block = generatedSection(id, body);
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end);
  if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
    const addonsEnd = "<!-- GENERATED:ADDONS:END -->";
    const addonsEndIndex = source.indexOf(addonsEnd);
    if (addonsEndIndex !== -1) {
      return `${source.slice(0, addonsEndIndex)}${block}\n${source.slice(addonsEndIndex)}`;
    }
    const trimmed = source.trimEnd();
    return `${trimmed}\n\n${block}\n`;
  }
  return `${source.slice(0, startIndex)}${block}${source.slice(endIndex + end.length)}`;
}

export function upsertNamedRegion(source: string, start: string, end: string, body: string): string {
  const block = `${start}\n${body.trim()}\n${end}`;
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end);
  if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
    const trimmed = source.trimEnd();
    return `${trimmed}\n\n${block}\n`;
  }
  return `${source.slice(0, startIndex)}${block}${source.slice(endIndex + end.length)}`;
}

export class DocumentationManager {
  constructor(private readonly fs: FileSystemService) {}

  async writeFile(relativePath: string, contents: string): Promise<void> {
    await this.fs.write(relativePath, contents);
  }

  async write(relativePath: string, contents: string): Promise<void> {
    await this.writeFile(relativePath, contents);
  }

  async upsertAddonSection(relativePath: string, addonId: string, body: string): Promise<void> {
    const existing = (await this.fs.exists(relativePath)) ? await this.fs.read(relativePath) : "";
    await this.fs.write(relativePath, upsertGeneratedSection(existing, addonId, body));
  }


  async upsertRegion(
    relativePath: string,
    start: string,
    end: string,
    body: string,
  ): Promise<void> {
    const existing = (await this.fs.exists(relativePath)) ? await this.fs.read(relativePath) : "";
    await this.fs.write(relativePath, upsertNamedRegion(existing, start, end, body));
  }
}
