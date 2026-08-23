import type { PackageJson } from "./types.js";
import type { FileSystemService } from "./filesystem.js";
import { ScriptManager } from "./script-manager.js";

export class PackageJsonManager {
  private data: PackageJson;
  readonly scripts: ScriptManager;

  constructor(data: PackageJson) {
    this.data = { ...data };
    this.scripts = new ScriptManager(data.scripts ?? {});
  }

  static async load(fs: FileSystemService): Promise<PackageJsonManager> {
    const raw = await fs.read("package.json");
    const parsed = JSON.parse(raw) as PackageJson;
    return new PackageJsonManager(parsed);
  }

  setName(name: string): void {
    this.data.name = name;
  }

  addDependency(name: string, version: string): void {
    this.data.dependencies = { ...this.data.dependencies, [name]: version };
  }

  addDevDependency(name: string, version: string): void {
    this.data.devDependencies = { ...this.data.devDependencies, [name]: version };
  }

  setField(key: string, value: unknown): void {
    this.data[key] = value;
  }

  snapshot(): PackageJson {
    return {
      ...this.data,
      scripts: this.scripts.toRecord(),
    };
  }

  async save(fs: FileSystemService): Promise<void> {
    const json = JSON.stringify(this.snapshot(), null, 2) + "\n";
    await fs.write("package.json", json);
  }
}
