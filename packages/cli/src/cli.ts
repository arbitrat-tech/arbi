#!/usr/bin/env node

import * as p from "@clack/prompts";
import { Command } from "commander";
import { createRequire } from "node:module";
import path from "node:path";
import pc from "picocolors";
import { GeneratorError } from "@arbitrat/core";
import { generateNextApp, createAddonsRegistry } from "@arbitrat/next-generator";
import { generateNestApp } from "@arbitrat/nest-generator";
import { generateWorkspace } from "./workspace.js";
import type { CssStrategy } from "@arbitrat/core";

function handleCancel(value: unknown): void {
  if (p.isCancel(value)) {
    p.cancel("Cancelled.");
    process.exit(0);
  }
}

async function promptAddons(
  kind: "next" | "nest",
  options: { hideIds?: string[] } = {},
): Promise<{
  selected: string[];
  addonConfig: Record<string, Record<string, unknown>>;
}> {
  const registry = createAddonsRegistry();
  const hideIds = new Set(options.hideIds ?? []);
  const addons =
    kind === "next"
      ? registry.list().filter((addon) => !hideIds.has(addon.id))
      : [
          { id: "jest", name: "Jest", description: "Unit testing with Jest and ts-jest" },
          ...registry
            .list()
            .filter((addon) => ["prisma", "redis", "docker", "sentry"].includes(addon.id)),
        ];

  p.note(
    [
      "Space toggles. Arrows move. Enter confirms.",
      "Select none if you want the base scaffold only.",
    ].join("\n"),
    "Add-ons",
  );

  const selected = await p.multiselect({
    message: "Select add-ons",
    required: false,
    options: addons.map((addon) => ({
      value: addon.id,
      label: addon.name,
      hint: addon.description,
    })),
  });
  handleCancel(selected);
  const selectedAddons = (selected as string[]) ?? [];
  const addonConfig: Record<string, Record<string, unknown>> = {};

  if (selectedAddons.includes("i18n")) {
    const locales = await p.text({
      message: "Locales (comma-separated)",
      placeholder: "en,es",
      initialValue: "en",
    });
    handleCancel(locales);
    const defaultLocale = await p.text({
      message: "Default locale",
      initialValue: String(locales).split(",")[0]?.trim() ?? "en",
    });
    handleCancel(defaultLocale);
    addonConfig.i18n = {
      locales: String(locales),
      defaultLocale: String(defaultLocale).trim(),
    };
  }

  return { selected: selectedAddons, addonConfig };
}

async function runCreate(nameArg?: string): Promise<void> {
  p.intro(pc.bgCyan(pc.black(" arbi ")));

  const name =
    nameArg ??
    (await p.text({
      message: "Workspace name",
      placeholder: "my-app",
      validate: (value) => (value.trim() ? undefined : "Name is required"),
    }));
  handleCancel(name);

  const stack = await p.select({
    message: "What are you creating?",
    options: [
      { value: "next", label: "Next.js" },
      { value: "nest", label: "NestJS" },
    ],
  });
  handleCancel(stack);

  const projectName = String(name).trim();
  const targetDir = path.resolve(process.cwd(), projectName);
  const spinner = p.spinner();

  try {
    if (stack === "nest") {
      const nestAddons = await promptAddons("nest");
      spinner.start("Generating NestJS service...");
      await generateNestApp({
        projectName,
        targetDir,
        selectedAddons: nestAddons.selected,
      });
      spinner.stop("NestJS service created.");
      p.outro(`cd ${projectName}\nAdd INFISICAL_TOKEN to .env\nnpm run start:dev`);
      return;
    }

    const css = await p.select({
      message: "CSS strategy",
      options: [
        { value: "tailwind", label: "Tailwind CSS" },
        { value: "css-modules", label: "CSS Modules" },
      ],
    });
    handleCancel(css);

    const withNest = await p.confirm({
      message: "Offload a heavy backend to NestJS (pnpm workspace with apps/web + apps/api)?",
      initialValue: false,
    });
    handleCancel(withNest);

    const nextAddons = await promptAddons("next", {
      hideIds: withNest ? ["prisma", "redis"] : [],
    });
    let nestAddons = { selected: [] as string[], addonConfig: {} };

    if (withNest) {
      p.note("Nest add-ons apply to apps/api only. Prisma and Redis belong on the API, not in Next.", "Backend");
      nestAddons = await promptAddons("nest");
    }

    spinner.start("Generating workspace...");
    if (withNest) {
      await generateWorkspace({
        projectName,
        targetDir,
        cssStrategy: css as CssStrategy,
        nextAddons: nextAddons.selected,
        nextAddonConfig: nextAddons.addonConfig,
        nestAddons: nestAddons.selected,
      });
    } else {
      await generateNextApp({
        projectName,
        targetDir,
        cssStrategy: css as CssStrategy,
        selectedAddons: nextAddons.selected,
        addonConfig: nextAddons.addonConfig,
      });
    }
    spinner.stop("Workspace created.");
    p.outro(
      withNest
        ? `cd ${projectName}\npnpm install\nAdd INFISICAL_TOKEN to apps/web/.env and apps/api/.env\npnpm --filter web dev`
        : `cd ${projectName}\nAdd INFISICAL_TOKEN to .env\nnpm run dev`,
    );
  } catch (error) {
    spinner.stop("Generation failed.");
    const message = error instanceof GeneratorError ? error.format() : String(error);
    p.log.error(message);
    process.exit(1);
  }
}

const { version } = createRequire(import.meta.url)("../package.json") as { version: string };

const program = new Command();
program
  .name("arbi")
  .description("Arbitrat CLI — opinionated generators for Arbitrat engineers")
  .version(version, "-v, --version", "Print the CLI version");

program
  .command("create")
  .description("Create a workspace")
  .command("workspace")
  .argument("[name]", "Directory name")
  .action(async (name?: string) => {
    await runCreate(name);
  });

await program.parseAsync(process.argv);
