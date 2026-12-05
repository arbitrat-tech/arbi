import { describe, expect, it } from "vitest";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  CommandRunner,
  DocumentationManager,
  FileSystemService,
  NpmPackageManager,
  PackageJsonManager,
  type GeneratorContext,
} from "@arbitrat/core";
import {
  applyThemeProviderToLayout,
  stripClassNameAttr,
  themingAddon,
} from "../src/addons/theming.js";

describe("theming hydration layout patch", () => {
  it("strips nested className expressions from attribute strings", () => {
    const { cleaned, classExpr } = stripClassNameAttr(
      ` lang="en" className={\`\${zain.variable} \${dmSans.variable}\`} `,
    );
    expect(classExpr).toBe("`${zain.variable} ${dmSans.variable}`");
    expect(cleaned).toBe('lang="en"');
  });

  it("moves html font classes to body and adds ThemeProvider + suppressHydrationWarning", () => {
    const input = `import type { ReactNode } from "react";
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={\`\${zain.variable} \${dmSans.variable}\`}>
      <body className={dmSans.className}>
        <ModalProvider>{children}</ModalProvider>
      </body>
    </html>
  );
}
`;
    const out = applyThemeProviderToLayout(input);
    expect(out).toContain('from "@/components/providers/theme-provider"');
    expect(out).toMatch(/<html lang="en" suppressHydrationWarning>/);
    expect(out).not.toMatch(/<html[^>]*className=/);
    expect(out).toContain("<ThemeProvider>");
    expect(out).toContain("</ThemeProvider>");
    expect(out).toContain("className={`${zain.variable} ${dmSans.variable} ${dmSans.className}`}");
  });

  it("writes a ThemeProvider with disableTransitionOnChange and a hydration-safe layout", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "arbi-theme-"));
    try {
      await mkdir(path.join(root, "app"), { recursive: true });
      await writeFile(
        path.join(root, "package.json"),
        JSON.stringify({ name: "tmp", scripts: {} }, null, 2),
      );
      await writeFile(
        path.join(root, "app/layout.tsx"),
        `import type { ReactNode } from "react";
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={\`\${zain.variable} \${dmSans.variable}\`}>
      <body className={dmSans.className}>{children}</body>
    </html>
  );
}
`,
      );

      const runner = new CommandRunner();
      const filesystem = new FileSystemService(root);
      const ctx: GeneratorContext = {
        projectRoot: root,
        projectName: "tmp",
        packageManager: new NpmPackageManager(runner),
        packageManagerName: "npm",
        cssStrategy: "tailwind",
        selectedAddons: ["theming"],
        addonConfig: {},
        filesystem,
        runner,
        packageJson: await PackageJsonManager.load(filesystem),
        documentation: new DocumentationManager(filesystem),
        templatesRoot: path.join(root, "templates"),
      };

      await themingAddon.apply(ctx);

      const provider = await filesystem.read("components/providers/theme-provider.tsx");
      expect(provider).toContain("disableTransitionOnChange");
      expect(provider).toContain('attribute="class"');

      const layout = await filesystem.read("app/layout.tsx");
      expect(layout).toContain("suppressHydrationWarning");
      expect(layout).not.toMatch(/<html[^>]*className=/);
      expect(layout).toContain("<ThemeProvider>");
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
