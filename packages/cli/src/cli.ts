#!/usr/bin/env node

import * as p from "@clack/prompts";
import { Command } from "commander";
import { createRequire } from "node:module";
import path from "node:path";
import pc from "picocolors";
import { GeneratorError, toPackageName, type CssStrategy } from "@arbitrat/core";
import { generateNextApp, createAddonsRegistry } from "@arbitrat/next-generator";
import { generateNestApp } from "@arbitrat/nest-generator";
import { generateGoApp, type GoHttpFramework } from "@arbitrat/go-generator";
import { generateWorkspace } from "./workspace.js";
import { formatProgress, StepProgress } from "./progress.js";
import type { AppKind, AppSpec, WorkspaceLayout } from "./types.js";

function handleCancel(value: unknown): void {
  if (p.isCancel(value)) {
    p.cancel("Cancelled.");
    process.exit(0);
  }
}

async function promptAddons(
  kind: "next" | "nest" | "golang",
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
      : kind === "nest"
        ? [
            { id: "jest", name: "Jest", description: "Unit testing with Jest and ts-jest" },
            ...registry
              .list()
              .filter((addon) => ["prisma", "redis", "docker", "sentry"].includes(addon.id)),
          ]
        : [
            {
              id: "sqlc",
              name: "sqlc",
              description: "Postgres access with sqlc + golang-migrate",
            },
            { id: "redis", name: "Redis", description: "go-redis client helper" },
            { id: "docker", name: "Docker", description: "Multi-stage production Dockerfile" },
            { id: "test", name: "Go test", description: "Smoke unit test for the users service" },
            { id: "sentry", name: "Sentry", description: "sentry-go instrumentation" },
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

async function promptAppKind(): Promise<AppKind> {
  const kind = await p.select({
    message: "App type",
    options: [
      { value: "next", label: "Next.js" },
      { value: "nest", label: "NestJS" },
      { value: "golang", label: "Golang" },
    ],
  });
  handleCancel(kind);
  return kind as AppKind;
}

async function promptGoHttpFramework(): Promise<GoHttpFramework> {
  const framework = await p.select({
    message: "Go HTTP framework",
    options: [
      { value: "chi", label: "chi + sqlc" },
      { value: "gin", label: "gin + sqlc" },
    ],
  });
  handleCancel(framework);
  return framework as GoHttpFramework;
}

async function promptAppName(existing: string[]): Promise<string> {
  const taken = new Set(existing.map((name) => toPackageName(name)));
  const name = await p.text({
    message: "App name",
    placeholder: "web",
    validate: (value) => {
      const trimmed = value.trim();
      if (!trimmed) return "Name is required";
      const pkg = toPackageName(trimmed);
      if (!pkg) return "Name must contain letters or numbers";
      if (taken.has(pkg)) return `App "${pkg}" already added`;
      return undefined;
    },
  });
  handleCancel(name);
  return toPackageName(String(name).trim());
}

function nextPort(apps: AppSpec[]): number {
  const nextApps = apps.filter((app) => app.kind === "next");
  return 3000 + nextApps.length;
}

function apiPort(apps: AppSpec[]): number {
  const apis = apps.filter((app) => app.kind === "nest" || app.kind === "golang");
  return 3001 + apis.length;
}

async function promptAppConfig(
  kind: AppKind,
  appsSoFar: AppSpec[],
  options: { hideNextPersistence?: boolean } = {},
): Promise<AppSpec> {
  const name = await promptAppName(appsSoFar.map((app) => app.name));
  const hidePersistence =
    options.hideNextPersistence === true ||
    appsSoFar.some((app) => app.kind === "nest" || app.kind === "golang") ||
    kind === "nest" ||
    kind === "golang";

  if (kind === "next") {
    const css = await p.select({
      message: "CSS strategy",
      options: [
        { value: "tailwind", label: "Tailwind CSS" },
        { value: "css-modules", label: "CSS Modules" },
      ],
    });
    handleCancel(css);
    const nextAddons = await promptAddons("next", {
      hideIds: hidePersistence ? ["prisma", "redis"] : [],
    });
    return {
      name,
      kind,
      port: nextPort(appsSoFar),
      cssStrategy: css as CssStrategy,
      selectedAddons: nextAddons.selected,
      addonConfig: nextAddons.addonConfig,
    };
  }

  if (kind === "nest") {
    const nestAddons = await promptAddons("nest");
    return {
      name,
      kind,
      port: apiPort(appsSoFar),
      selectedAddons: nestAddons.selected,
      addonConfig: nestAddons.addonConfig,
    };
  }

  const httpFramework = await promptGoHttpFramework();
  const goAddons = await promptAddons("golang");
  return {
    name,
    kind,
    port: apiPort(appsSoFar),
    httpFramework,
    selectedAddons: goAddons.selected,
    addonConfig: goAddons.addonConfig,
  };
}

async function promptMonorepoApps(): Promise<AppSpec[]> {
  const apps: AppSpec[] = [];

  while (true) {
    const summary =
      apps.length === 0
        ? "No apps yet. At least one is required."
        : apps
            .map((app) =>
              app.kind === "golang"
                ? `${app.name} (golang/${app.httpFramework ?? "chi"})`
                : `${app.name} (${app.kind})`,
            )
            .join(", ");
    p.note(summary, "Apps");

    const action = await p.select({
      message: apps.length === 0 ? "Add an app" : "What next?",
      options:
        apps.length === 0
          ? [{ value: "create", label: "Create new app" }]
          : [
              { value: "create", label: "Create new app" },
              { value: "done", label: "Done" },
            ],
    });
    handleCancel(action);

    if (action === "done") {
      if (apps.length === 0) {
        p.log.warn("Add at least one app before finishing.");
        continue;
      }
      break;
    }

    const kind = await promptAppKind();
    const hideNextPersistence = apps.some(
      (app) => app.kind === "nest" || app.kind === "golang",
    );
    const app = await promptAppConfig(kind, apps, { hideNextPersistence });
    apps.push(app);
  }

  return apps;
}

async function promptStandaloneApp(): Promise<AppSpec> {
  const kind = await promptAppKind();
  return promptAppConfig(kind, []);
}

function outroForStandalone(app: AppSpec, projectName: string): string {
  if (app.kind === "next") {
    return `cd ${projectName}\nAdd INFISICAL_TOKEN to .env\nnpm run dev`;
  }
  if (app.kind === "nest") {
    return `cd ${projectName}\nAdd INFISICAL_TOKEN to .env\nnpm run start:dev`;
  }
  return `cd ${projectName}\nAdd INFISICAL_TOKEN to .env\nnpm install\nnpm run start:dev`;
}

function outroForMonorepo(apps: AppSpec[], projectName: string): string {
  const envLines = apps
    .map((app) => `Add INFISICAL_TOKEN to apps/${toPackageName(app.name)}/.env`)
    .join("\n");
  const first = apps[0]!;
  const devHint =
    first.kind === "next"
      ? `pnpm --filter ${toPackageName(first.name)} dev`
      : `pnpm --filter ${toPackageName(first.name)} start:dev`;
  return `cd ${projectName}\npnpm install\n${envLines}\n${devHint}`;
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

  const layout = await p.select({
    message: "Project layout",
    options: [
      { value: "monorepo", label: "pnpm monorepo (apps/* — add multiple apps)" },
      { value: "standalone", label: "Standalone single repo" },
    ],
  });
  handleCancel(layout);

  const projectName = String(name).trim();
  const targetDir = path.resolve(process.cwd(), projectName);
  const spinner = p.spinner();
  const reportProgress = (percent: number, message: string): void => {
    spinner.message(formatProgress(percent, message));
  };

  try {
    if ((layout as WorkspaceLayout) === "standalone") {
      const app = await promptStandaloneApp();
      const kindLabel =
        app.kind === "next" ? "Next.js" : app.kind === "nest" ? "NestJS" : "Go";
      const progress = new StepProgress(2, ({ percent, message }) => {
        reportProgress(percent, message);
      });

      spinner.start(formatProgress(0, `Preparing ${kindLabel} app…`));
      progress.tick(
        `Scaffolding ${kindLabel} (install / network steps can take a while)…`,
      );

      if (app.kind === "next") {
        await generateNextApp({
          projectName,
          targetDir,
          cssStrategy: app.cssStrategy ?? "tailwind",
          selectedAddons: app.selectedAddons,
          addonConfig: app.addonConfig,
          port: app.port,
        });
      } else if (app.kind === "nest") {
        await generateNestApp({
          projectName,
          targetDir,
          selectedAddons: app.selectedAddons,
          port: app.port,
        });
      } else {
        await generateGoApp({
          projectName,
          targetDir,
          selectedAddons: app.selectedAddons,
          httpFramework: app.httpFramework ?? "chi",
          port: app.port,
          workspaceName: projectName,
        });
      }

      progress.tick("Finalizing…");
      progress.done("Workspace ready");
      spinner.stop(formatProgress(100, "Workspace created."));
      p.outro(outroForStandalone(app, projectName));
      return;
    }

    const apps = await promptMonorepoApps();
    spinner.start(formatProgress(0, "Starting pnpm workspace…"));
    await generateWorkspace({
      projectName,
      targetDir,
      apps,
      onProgress: ({ percent, message }) => {
        reportProgress(percent, message);
      },
    });
    spinner.stop(formatProgress(100, "Workspace created."));
    p.outro(outroForMonorepo(apps, projectName));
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
