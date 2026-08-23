export type CssStrategy = "tailwind" | "css-modules";

export type PackageManagerName = "npm" | "pnpm";

export interface PackageJson {
  name?: string;
  version?: string;
  private?: boolean;
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  [key: string]: unknown;
}

export interface AddonDocumentation {
  architecture?: string;
  setup?: string;
  theming?: string;
  internationalization?: string;
  environment?: string;
  caching?: string;
  seo?: string;
  integrations?: string;
}

export type AddonId = string;
