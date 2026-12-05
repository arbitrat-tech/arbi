import { readFile } from "node:fs/promises";
import path from "node:path";
import type { GeneratorContext } from "@arbitrat/core";
import { STACK_END, STACK_START, toPackageName } from "@arbitrat/core";
import { GITKEEP_NOTE, commitMsgHook, postMergeHook, preCommitHook } from "./husky.js";
import { templatePath } from "./paths.js";

async function loadTemplate(
  relative: string,
  replacements: Record<string, string> = {},
): Promise<string> {
  let contents = await readFile(templatePath(relative), "utf8");
  for (const [key, value] of Object.entries(replacements)) {
    contents = contents.replaceAll(`{{${key}}}`, value);
  }
  return contents;
}

const LAYER_DIRS = ["types"];

const SHARED_FILES = [
  "components/ui/ImageFallback.tsx",
  "hooks/useClickOutside.ts",
  "hooks/useCarousel.ts",
  "hooks/useInfiniteScroll.ts",
  "lib/dom/body-scroll.ts",
  "lib/monitoring/report.ts",
  "lib/logger.ts",
  "lib/api/handle-api.ts",
  "src/modules/users/user.schema.ts",
  "src/modules/users/user.repository.ts",
  "src/modules/users/user.service.ts",
  "src/modules/users/user.controller.ts",
  "src/modules/users/index.ts",
  "app/api/users/route.ts",
  "app/api/health/route.ts",
  "proxy.ts",
];

const CSS_MODULE_FILES = [
  "components/wrapper/PageWrapper.tsx",
  "components/wrapper/page-wrapper.module.css",
  "components/wrapper/SectionWrapper.tsx",
  "components/wrapper/section-wrapper.module.css",
  "components/ui/Separator.tsx",
  "components/ui/separator.module.css",
  "components/ui/Skeleton.tsx",
  "components/ui/skeleton.module.css",
  "hooks/useModal.tsx",
  "hooks/use-modal.module.css",
];

export async function applyBaseOverlay(
  ctx: GeneratorContext,
  options: { skipHusky?: boolean; port?: number } = {},
): Promise<void> {
  const packageName = toPackageName(ctx.projectName);
  const port = options.port ?? 3000;
  ctx.packageJson.setName(packageName);

  for (const file of SHARED_FILES) {
    await ctx.filesystem.copyFrom(templatePath(file), file);
  }
  if (ctx.cssStrategy === "tailwind") {
    await ctx.filesystem.copyFrom(
      templatePath("tailwind/PageWrapper.tsx"),
      "components/wrapper/PageWrapper.tsx",
    );
    await ctx.filesystem.copyFrom(
      templatePath("tailwind/SectionWrapper.tsx"),
      "components/wrapper/SectionWrapper.tsx",
    );
    await ctx.filesystem.copyFrom(templatePath("tailwind/Separator.tsx"), "components/ui/Separator.tsx");
    await ctx.filesystem.copyFrom(templatePath("tailwind/Skeleton.tsx"), "components/ui/Skeleton.tsx");
    await ctx.filesystem.copyFrom(templatePath("tailwind/useModal.tsx"), "hooks/useModal.tsx");
  } else {
    for (const file of CSS_MODULE_FILES) {
      await ctx.filesystem.copyFrom(templatePath(file), file);
    }
  }
  for (const dir of LAYER_DIRS) {
    await ctx.filesystem.ensureDir(dir);
    await ctx.filesystem.write(path.join(dir, ".gitkeep"), GITKEEP_NOTE);
  }

  ctx.packageJson.addDevDependency("prettier", "^3.6.2");
  ctx.packageJson.addDevDependency("eslint-config-prettier", "^10.1.8");
  ctx.packageJson.addDevDependency("dotenv-cli", "^10.0.0");
  ctx.packageJson.addDependency("@infisical/cli", "^0.43.125");
  if (!options.skipHusky) {
    ctx.packageJson.addDevDependency("husky", "^9.1.7");
    ctx.packageJson.addDevDependency("lint-staged", "^16.1.5");
  }

  ctx.packageJson.scripts.add("dev", `next dev --turbopack -p ${port}`);
  ctx.packageJson.scripts.add("build", "next build --turbopack");
  ctx.packageJson.scripts.add("build:ci", "next build");
  ctx.packageJson.scripts.add("start", `next start -p ${port}`);
  ctx.packageJson.scripts.add("start:prod", `next start -p ${port}`);
  ctx.packageJson.scripts.add("lint", "eslint .");
  ctx.packageJson.scripts.add("typecheck", "tsc --noEmit");
  ctx.packageJson.scripts.add("format", "prettier --write .");
  ctx.packageJson.scripts.add("format:check", "prettier --check .");
  if (!options.skipHusky) {
    ctx.packageJson.scripts.setRaw("prepare", "husky");
    ctx.packageJson.setField("lint-staged", {
      "*.{js,jsx,ts,tsx,md,json,css}": "prettier --write",
    });
  }
  ctx.packageJson.scripts.setRaw(
    "check:lockfile",
    ctx.packageManagerName === "pnpm"
      ? "pnpm install --frozen-lockfile --ignore-scripts"
      : "npm ci --dry-run --ignore-scripts",
  );

  await ctx.filesystem.write(
    ".prettierrc",
    JSON.stringify(
      {
        semi: true,
        singleQuote: false,
        trailingComma: "all",
        printWidth: 100,
      },
      null,
      2,
    ) + "\n",
  );
  await ctx.filesystem.write(".prettierignore", "node_modules\n.next\ndist\ncoverage\n");

  const gitignore = (await ctx.filesystem.exists(".gitignore"))
    ? await ctx.filesystem.read(".gitignore")
    : "";
  if (!gitignore.includes(".env")) {
    await ctx.filesystem.write(
      ".gitignore",
      `${gitignore.trimEnd()}\n\n# Secrets\n.env\n.env.local\n.env.*.local\n`,
    );
  }

  await ctx.filesystem.write(".env", `INFISICAL_TOKEN=\nPORT=${port}\n`);

  const replacements = {
    PROJECT_NAME: ctx.projectName,
    CSS_STRATEGY: ctx.cssStrategy === "tailwind" ? "Tailwind CSS" : "CSS Modules",
  };

  const docs: Record<string, string> = {
    "SETUP.md": await loadTemplate("documentation/SETUP.md", replacements),
    "CONTRIBUTING.md": await loadTemplate("documentation/CONTRIBUTING.md", replacements),
    "AGENTS.md": await loadTemplate("documentation/AGENTS.md", replacements),
    "README.md": await loadTemplate("documentation/README.md", replacements),
    "docs/ARCHITECTURE.md": await loadTemplate("documentation/ARCHITECTURE.md", replacements),
    "docs/CACHING.md": await loadTemplate("documentation/CACHING.md", replacements),
    "docs/THEMING.md": await loadTemplate("documentation/THEMING.md", replacements),
    "docs/INTERNATIONALIZATION.md": await loadTemplate(
      "documentation/INTERNATIONALIZATION.md",
      replacements,
    ),
    "docs/SEO.md": await loadTemplate("documentation/SEO.md", replacements),
    "docs/ENVIRONMENT.md": await loadTemplate("documentation/ENVIRONMENT.md", replacements),
    "docs/INTEGRATIONS.md": await loadTemplate("documentation/INTEGRATIONS.md", replacements),
    "docs/CHANGELOG.md": await loadTemplate("documentation/CHANGELOG.md", replacements),
    "CLAUDE.md": "@AGENTS.md\n",
  };

  for (const [file, contents] of Object.entries(docs)) {
    await ctx.documentation.writeFile(file, contents);
  }

  const stackBody = [
    `- Next.js (App Router) + TypeScript`,
    `- ${replacements.CSS_STRATEGY}`,
    `- ESLint + Prettier`,
    `- Husky (\`pre-commit\`, \`commit-msg\`, \`post-merge\`)`,
    `- Infisical + dotenv-cli for environment execution`,
  ].join("\n");

  await ctx.documentation.upsertRegion("docs/ARCHITECTURE.md", STACK_START, STACK_END, stackBody);

  if (await ctx.filesystem.exists("eslint.config.mjs")) {
    let eslint = await ctx.filesystem.read("eslint.config.mjs");
    if (!eslint.includes("eslint-config-prettier")) {
      eslint = eslint.replace(
        `import nextTs from "eslint-config-next/typescript";`,
        `import nextTs from "eslint-config-next/typescript";\nimport prettier from "eslint-config-prettier";`,
      );
      eslint = eslint.replace(`...nextTs,`, `...nextTs,\n  prettier,`);
      await ctx.filesystem.write("eslint.config.mjs", eslint);
    }
  }

  await writeStarterHome(ctx, replacements.PROJECT_NAME);

  await ctx.packageJson.save(ctx.filesystem);
}

async function writeStarterHome(ctx: GeneratorContext, projectName: string): Promise<void> {
  const layout = await loadTemplate("app/layout.tsx", { PROJECT_NAME: projectName });
  await ctx.filesystem.write("app/layout.tsx", layout);

  if (ctx.cssStrategy === "tailwind") {
    const page = await loadTemplate("tailwind/page.tsx", {});
    await ctx.filesystem.write("app/page.tsx", page);
    if (await ctx.filesystem.exists("app/page.module.css")) {
      await ctx.filesystem.remove("app/page.module.css");
    }
  } else {
    const page = await loadTemplate("app/page.tsx", {});
    const styles = await loadTemplate("app/page.module.css", {});
    await ctx.filesystem.write("app/page.tsx", page);
    await ctx.filesystem.write("app/page.module.css", styles);
  }

  if (await ctx.filesystem.exists("app/globals.css")) {
    const globals = await ctx.filesystem.read("app/globals.css");
    if (!globals.includes("--font-dm-sans")) {
      await ctx.filesystem.write(
        "app/globals.css",
        `${globals.trimEnd()}

body {
  font-family: var(--font-dm-sans), system-ui, sans-serif;
  background: #fafafa;
  color: #171717;
}
`,
      );
    }
  }
}

export async function configureHusky(ctx: GeneratorContext): Promise<void> {
  await ctx.runner.run("npx", ["husky", "init"], { cwd: ctx.projectRoot });

  await ctx.filesystem.write(".husky/pre-commit", preCommitHook());
  await ctx.filesystem.write(".husky/commit-msg", commitMsgHook());
  await ctx.filesystem.write(
    ".husky/post-merge",
    postMergeHook({ prisma: ctx.selectedAddons.includes("prisma") }),
  );
}
