import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { GeneratorError } from "./errors.js";

export class FileSystemService {
  constructor(private readonly projectRoot: string) {}

  resolve(...segments: string[]): string {
    const resolved = path.resolve(this.projectRoot, ...segments);
    const root = path.resolve(this.projectRoot);
    if (resolved !== root && !resolved.startsWith(root + path.sep)) {
      throw new GeneratorError({
        message: "Refusing to write outside the project directory.",
        operation: "filesystem",
        projectPath: this.projectRoot,
      });
    }
    return resolved;
  }

  async exists(relativePath: string): Promise<boolean> {
    try {
      await stat(this.resolve(relativePath));
      return true;
    } catch {
      return false;
    }
  }

  async read(relativePath: string): Promise<string> {
    return readFile(this.resolve(relativePath), "utf8");
  }

  async write(relativePath: string, contents: string): Promise<void> {
    const full = this.resolve(relativePath);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, contents, "utf8");
  }

  async ensureDir(relativePath: string): Promise<void> {
    await mkdir(this.resolve(relativePath), { recursive: true });
  }

  async remove(relativePath: string): Promise<void> {
    await rm(this.resolve(relativePath), { recursive: true, force: true });
  }

  async isEmptyDir(relativePath = "."): Promise<boolean> {
    const full = this.resolve(relativePath);
    try {
      const entries = await readdir(full);
      return entries.length === 0;
    } catch {
      return true;
    }
  }

  async copyFrom(sourcePath: string, relativeDest: string): Promise<void> {
    const contents = await readFile(sourcePath, "utf8");
    await this.write(relativeDest, contents);
  }

  async move(fromRelative: string, toRelative: string): Promise<void> {
    const dest = this.resolve(toRelative);
    await mkdir(path.dirname(dest), { recursive: true });
    await rename(this.resolve(fromRelative), dest);
  }
}

export async function pathExists(target: string): Promise<boolean> {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}
