import { describe, expect, it } from "vitest";
import { INFISICAL_PREFIX, ScriptManager, wrapScript } from "@arbitrat/core";

describe("ScriptManager", () => {
  it("wraps commands with Infisical exactly once", () => {
    const manager = new ScriptManager();
    manager.add("dev", "next dev");
    manager.add("dev", "next dev --turbopack");
    const script = manager.get("dev");
    expect(script?.startsWith(INFISICAL_PREFIX)).toBe(true);
    expect(script).toBe(`${INFISICAL_PREFIX} next dev --turbopack`);
    expect(script?.split(INFISICAL_PREFIX).length).toBe(2);
  });

  it("does not double-wrap existing prefixes", () => {
    expect(wrapScript(`${INFISICAL_PREFIX} jest`)).toBe(`${INFISICAL_PREFIX} jest`);
  });
});
