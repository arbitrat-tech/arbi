import { describe, expect, it } from "vitest";
import { PackageJsonManager } from "@arbitrat/core";

describe("PackageJsonManager", () => {
  it("merges dependencies and scripts", () => {
    const pkg = new PackageJsonManager({
      name: "app",
      scripts: { lint: "eslint ." },
    });
    pkg.addDependency("next-themes", "^0.4.6");
    pkg.addDevDependency("jest", "^30.0.0");
    pkg.scripts.add("test", "jest");
    const snap = pkg.snapshot();
    expect(snap.dependencies?.["next-themes"]).toBe("^0.4.6");
    expect(snap.devDependencies?.jest).toBe("^30.0.0");
    expect(snap.scripts?.test).toContain("infisical run");
    expect(snap.scripts?.lint).toContain("eslint");
  });
});
