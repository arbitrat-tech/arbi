import { mkdtemp, readFile, rm, writeFile, mkdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CommandRunner,
  DocumentationManager,
  FileSystemService,
  NpmPackageManager,
  PackageJsonManager,
  type GeneratorContext,
} from "@arbitrat/core";
import { applyAddonDocumentationAsync } from "../src/core/write-addon-docs.js";
import { prismaAddon } from "../src/addons/prisma.js";
import { redisAddon } from "../src/addons/redis.js";
import { jestAddon } from "../src/addons/jest.js";
import { sentryAddon } from "../src/addons/sentry.js";
import { wrapNextConfigWithSentry } from "../src/core/sentry.js";

async function makeCtx(root: string): Promise<GeneratorContext> {
  const filesystem = new FileSystemService(root);
  await writeFile(
    path.join(root, "package.json"),
    JSON.stringify({ name: "tmp", scripts: {} }, null, 2),
  );
  await writeFile(path.join(root, ".env"), "INFISICAL_TOKEN=\n");
  await mkdir(path.join(root, "docs"), { recursive: true });
  await writeFile(path.join(root, "docs/ARCHITECTURE.md"), "# Architecture\n");
  await writeFile(path.join(root, "SETUP.md"), "# Setup\n");
  await writeFile(
    path.join(root, "docs/ENVIRONMENT.md"),
    "# Environment\n\n<!-- GENERATED:ADDONS:START -->\n<!-- GENERATED:ADDONS:END -->\n",
  );
  await writeFile(
    path.join(root, "docs/INTEGRATIONS.md"),
    "# Integrations\n\n<!-- GENERATED:ADDONS:START -->\n<!-- GENERATED:ADDONS:END -->\n",
  );
  await writeFile(path.join(root, "docs/CACHING.md"), "# Caching\n");
  await writeFile(
    path.join(root, "next.config.ts"),
    `const nextConfig = {};\nexport default nextConfig;\n`,
  );
  const runner = new CommandRunner();
  return {
    projectRoot: root,
    projectName: "tmp",
    packageManager: new NpmPackageManager(runner),
    packageManagerName: "npm",
    cssStrategy: "tailwind",
    selectedAddons: ["prisma", "redis", "jest"],
    addonConfig: {},
    filesystem,
    runner,
    packageJson: await PackageJsonManager.load(filesystem),
    documentation: new DocumentationManager(filesystem),
    templatesRoot: path.join(root, "templates"),
  };
}

describe("addon apply (temp dir)", () => {
  it("prisma, redis, and jest write expected files and scripts", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "arbi-scaffold-"));
    try {
      const ctx = await makeCtx(root);
      await prismaAddon.apply(ctx);
      await redisAddon.apply(ctx);
      await jestAddon.apply(ctx);
      await applyAddonDocumentationAsync(ctx, prismaAddon);
      await applyAddonDocumentationAsync(ctx, redisAddon);

      const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8")) as {
        scripts: Record<string, string>;
      };
      expect(pkg.scripts["prisma:migrate"]).toContain("infisical run");
      expect(pkg.scripts.test).toContain("jest");
      expect(await readFile(path.join(root, "prisma/schema.prisma"), "utf8")).toContain(
        'provider     = "prisma-client"',
      );
      expect(await readFile(path.join(root, "prisma.config.ts"), "utf8")).toContain("DATABASE_URL");
      expect(await readFile(path.join(root, "lib/redis.ts"), "utf8")).toContain("REDIS_URL");
      expect(await readFile(path.join(root, "src/modules/users/user.redis.ts"), "utf8")).toContain(
        "users:list",
      );
      expect(await readFile(path.join(root, ".env"), "utf8")).toContain("INFISICAL_TOKEN=");
      const arch = await readFile(path.join(root, "docs/ARCHITECTURE.md"), "utf8");
      expect(arch).toContain("GENERATED:ADDON:PRISMA");
      expect(arch).toContain("GENERATED:ADDON:REDIS");
      const env = await readFile(path.join(root, "docs/ENVIRONMENT.md"), "utf8");
      expect(env).toContain("DATABASE_URL");
      expect(env).toContain("REDIS_URL");
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("sentry writes instrumentation, report re-exports, and wraps next.config last", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "arbi-scaffold-"));
    try {
      const ctx = await makeCtx(root);
      await writeFile(
        path.join(root, "next.config.ts"),
        `import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./lib/i18n/request.ts");
const nextConfig = {};
export default withNextIntl(nextConfig);
`,
      );
      await sentryAddon.apply(ctx);
      await applyAddonDocumentationAsync(ctx, sentryAddon);
      await wrapNextConfigWithSentry(ctx);

      expect(await readFile(path.join(root, "instrumentation.ts"), "utf8")).toContain(
        "@sentry/nextjs",
      );
      expect(await readFile(path.join(root, "lib/monitoring/report.ts"), "utf8")).toContain(
        'from "./sentry"',
      );
      const nextConfig = await readFile(path.join(root, "next.config.ts"), "utf8");
      expect(nextConfig).toContain("withSentryConfig(withNextIntl(nextConfig)");
      const env = await readFile(path.join(root, "docs/ENVIRONMENT.md"), "utf8");
      expect(env).toContain("NEXT_PUBLIC_SENTRY_DSN");
      const integrations = await readFile(path.join(root, "docs/INTEGRATIONS.md"), "utf8");
      expect(integrations).toContain("GENERATED:ADDON:SENTRY");
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
