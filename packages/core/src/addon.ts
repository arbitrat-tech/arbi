import type { AddonDocumentation, AddonId } from "./types.js";
import type { GeneratorContext } from "./context.js";

export interface Addon {
  id: AddonId;
  name: string;
  description: string;
  dependencies?: AddonId[];
  conflictsWith?: AddonId[];
  prompts?: (ctx: GeneratorContext) => Promise<Record<string, unknown>>;
  validate?: (ctx: GeneratorContext) => Promise<void>;
  apply: (ctx: GeneratorContext) => Promise<void>;
  getDocumentation?: (ctx: GeneratorContext) => AddonDocumentation;
}

export class AddonRegistry {
  private readonly addons = new Map<AddonId, Addon>();

  register(addon: Addon): void {
    if (this.addons.has(addon.id)) {
      throw new Error(`Add-on already registered: ${addon.id}`);
    }
    this.addons.set(addon.id, addon);
  }

  get(id: AddonId): Addon {
    const addon = this.addons.get(id);
    if (!addon) {
      throw new Error(`Unknown add-on: ${id}`);
    }
    return addon;
  }

  list(): Addon[] {
    return [...this.addons.values()];
  }

  all(): Addon[] {
    return this.list();
  }
}
