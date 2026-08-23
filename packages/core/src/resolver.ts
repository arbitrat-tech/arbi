import { GeneratorError } from "./errors.js";
import type { AddonId } from "./types.js";
import type { Addon, AddonRegistry } from "./addon.js";

export function resolveAddonOrder(registry: AddonRegistry, selected: AddonId[]): Addon[] {
  const unique = [...new Set(selected)];
  const visiting = new Set<AddonId>();
  const visited = new Set<AddonId>();
  const ordered: Addon[] = [];

  for (const id of unique) {
    const addon = registry.get(id);
    for (const conflict of addon.conflictsWith ?? []) {
      if (unique.includes(conflict)) {
        throw new GeneratorError({
          message: `Add-on "${addon.name}" conflicts with "${conflict}".`,
          operation: "addon-resolve",
          remediation: "Remove one of the conflicting add-ons and try again.",
        });
      }
    }
  }

  const visit = (id: AddonId): void => {
    if (visited.has(id)) {
      return;
    }
    if (visiting.has(id)) {
      throw new GeneratorError({
        message: `Circular add-on dependency involving "${id}".`,
        operation: "addon-resolve",
      });
    }
    visiting.add(id);
    const addon = registry.get(id);
    for (const dep of addon.dependencies ?? []) {
      if (!unique.includes(dep) && !selected.includes(dep)) {
        throw new GeneratorError({
          message: `Add-on "${addon.name}" requires "${dep}" to be selected.`,
          operation: "addon-resolve",
        });
      }
      visit(dep);
    }
    visiting.delete(id);
    visited.add(id);
    ordered.push(addon);
  };

  for (const id of unique) {
    visit(id);
  }

  return ordered;
}
