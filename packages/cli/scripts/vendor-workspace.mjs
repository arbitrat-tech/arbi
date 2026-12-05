#!/usr/bin/env node
/**
 * For publish, copy private workspace packages into packages/cli/vendor
 * and rewrite CLI dependencies to file:./vendor/... so npm installers
 * never need those packages on the registry.
 *
 * npm does not reliably install nested deps of in-tarball `file:` packages,
 * so external runtime deps from vendored packages (e.g. execa from core)
 * are hoisted onto the CLI package.json for install.
 *
 * Local development keeps workspace:* (restored by --clean / postpack).
 */
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cliRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(cliRoot, "../..");
const vendorRoot = path.join(cliRoot, "vendor");
const packageJsonPath = path.join(cliRoot, "package.json");
const backupPath = path.join(cliRoot, "package.json.prepack-backup");

const VENDORS = [
  { name: "@arbitrat/core", dir: "core", copy: ["src", "README.md", "package.json"] },
  {
    name: "@arbitrat/next-generator",
    dir: "next-generator",
    copy: ["src", "templates", "README.md", "package.json"],
  },
  {
    name: "@arbitrat/nest-generator",
    dir: "nest-generator",
    copy: ["src", "templates", "README.md", "package.json"],
  },
  {
    name: "@arbitrat/go-generator",
    dir: "go-generator",
    copy: ["src", "templates", "README.md", "package.json"],
  },
];

async function clean() {
  await rm(vendorRoot, { recursive: true, force: true });
  try {
    const backup = await readFile(backupPath, "utf8");
    await writeFile(packageJsonPath, backup);
    await rm(backupPath, { force: true });
    console.log("Restored packages/cli/package.json and removed vendor/");
  } catch {
    // no backup — already clean
  }
}

async function rewriteVendorPackageJson(vendorPkgPath) {
  const raw = await readFile(vendorPkgPath, "utf8");
  const pkg = JSON.parse(raw);
  delete pkg.private;
  const hoisted = {};
  if (pkg.dependencies) {
    const nextDeps = {};
    for (const [dep, spec] of Object.entries(pkg.dependencies)) {
      if (dep.startsWith("@arbitrat/")) {
        if (dep === "@arbitrat/core") {
          nextDeps[dep] = "file:../core";
        } else {
          nextDeps[dep] = spec;
        }
        continue;
      }
      // External deps are installed on the CLI root instead.
      hoisted[dep] = spec;
    }
    pkg.dependencies = nextDeps;
  }
  await writeFile(vendorPkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
  return hoisted;
}

async function vendor() {
  await clean();

  const original = await readFile(packageJsonPath, "utf8");
  await writeFile(backupPath, original);

  await mkdir(vendorRoot, { recursive: true });

  const hoisted = {};
  for (const entry of VENDORS) {
    const srcRoot = path.join(repoRoot, "packages", entry.dir);
    const destRoot = path.join(vendorRoot, entry.dir);
    await mkdir(destRoot, { recursive: true });
    for (const item of entry.copy) {
      const from = path.join(srcRoot, item);
      const to = path.join(destRoot, item);
      await cp(from, to, { recursive: true });
    }
    Object.assign(hoisted, await rewriteVendorPackageJson(path.join(destRoot, "package.json")));
    console.log(`Vendored ${entry.name} -> vendor/${entry.dir}`);
  }

  const pkg = JSON.parse(original);
  pkg.dependencies["@arbitrat/core"] = "file:./vendor/core";
  pkg.dependencies["@arbitrat/next-generator"] = "file:./vendor/next-generator";
  pkg.dependencies["@arbitrat/nest-generator"] = "file:./vendor/nest-generator";
  pkg.dependencies["@arbitrat/go-generator"] = "file:./vendor/go-generator";
  for (const [dep, spec] of Object.entries(hoisted)) {
    if (!pkg.dependencies[dep]) {
      pkg.dependencies[dep] = spec;
      console.log(`Hoisted runtime dep ${dep}@${spec}`);
    }
  }
  const files = new Set(pkg.files ?? ["src", "README.md"]);
  files.add("vendor");
  pkg.files = [...files];

  await writeFile(packageJsonPath, `${JSON.stringify(pkg, null, 2)}\n`);
  console.log("Rewrote packages/cli/package.json for pack/publish (backup kept)");
}

if (process.argv.includes("--clean")) {
  await clean();
} else {
  await vendor();
}
