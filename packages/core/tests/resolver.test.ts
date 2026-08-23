import { describe, expect, it } from "vitest";
import { AddonRegistry, resolveAddonOrder, GeneratorError, type Addon } from "@arbitrat/core";

function stub(partial: Pick<Addon, "id" | "name"> & Partial<Addon>): Addon {
  return {
    description: partial.description ?? partial.name,
    apply: async () => undefined,
    ...partial,
  };
}

describe("resolveAddonOrder", () => {
  it("orders by dependencies not selection order", () => {
    const registry = new AddonRegistry();
    registry.register(stub({ id: "a", name: "A", dependencies: ["b"] }));
    registry.register(stub({ id: "b", name: "B" }));
    const ordered = resolveAddonOrder(registry, ["a", "b"]);
    expect(ordered.map((item) => item.id)).toEqual(["b", "a"]);
  });

  it("detects conflicts", () => {
    const registry = new AddonRegistry();
    registry.register(stub({ id: "a", name: "A", conflictsWith: ["b"] }));
    registry.register(stub({ id: "b", name: "B" }));
    expect(() => resolveAddonOrder(registry, ["a", "b"])).toThrow(GeneratorError);
  });

  it("detects missing dependencies", () => {
    const registry = new AddonRegistry();
    registry.register(stub({ id: "a", name: "A", dependencies: ["b"] }));
    expect(() => resolveAddonOrder(registry, ["a"])).toThrow(GeneratorError);
  });

  it("detects cycles", () => {
    const registry = new AddonRegistry();
    registry.register(stub({ id: "a", name: "A", dependencies: ["b"] }));
    registry.register(stub({ id: "b", name: "B", dependencies: ["a"] }));
    expect(() => resolveAddonOrder(registry, ["a", "b"])).toThrow(GeneratorError);
  });
});
