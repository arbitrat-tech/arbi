import type { CssStrategy } from "@arbitrat/core";
import type { GoHttpFramework } from "@arbitrat/go-generator";

export type AppKind = "next" | "nest" | "golang";

export type WorkspaceLayout = "monorepo" | "standalone";

export type { GoHttpFramework };

export interface AppSpec {
  name: string;
  kind: AppKind;
  port: number;
  cssStrategy?: CssStrategy;
  httpFramework?: GoHttpFramework;
  selectedAddons: string[];
  addonConfig: Record<string, Record<string, unknown>>;
}
