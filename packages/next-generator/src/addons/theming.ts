import type { Addon } from "@arbitrat/core";

function layoutHasThemeProvider(source: string): boolean {
  return source.includes("ThemeProvider");
}

export const themingAddon: Addon = {
  id: "theming",
  name: "Theming",
  description: "Dark/light/system theming with next-themes",
  apply: async (ctx) => {
    ctx.packageJson.addDependency("next-themes", "^0.4.6");

    await ctx.filesystem.write(
      "components/providers/theme-provider.tsx",
      `"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
      {children}
    </NextThemesProvider>
  );
}
`,
    );

    const layoutPath = "app/layout.tsx";
    let layout = await ctx.filesystem.read(layoutPath);
    if (!layoutHasThemeProvider(layout)) {
      if (!layout.includes("ThemeProvider")) {
        layout = `import { ThemeProvider } from "@/components/providers/theme-provider";\n${layout}`;
      }
      layout = layout.replace(
        /<html([^>]*)>/,
        `<html$1 suppressHydrationWarning>`,
      );
      layout = layout.replace(
        /<body([^>]*)>/,
        `<body$1>\n        <ThemeProvider>`,
      );
      if (!layout.includes("</ThemeProvider>")) {
        layout = layout.replace("</body>", "        </ThemeProvider>\n      </body>");
      }
      await ctx.filesystem.write(layoutPath, layout);
    }

    await ctx.packageJson.save(ctx.filesystem);
  },
  getDocumentation: () => ({
    architecture: `### Theming

Theme management uses \`next-themes\` with class-based light/dark/system modes. The provider lives in \`components/providers/theme-provider.tsx\` and must keep the client boundary small. \`<html>\` includes \`suppressHydrationWarning\` so the theme bootstrap script does not cause hydration mismatches.`,
    setup: `### Theming

No extra environment variables are required. Follow [docs/THEMING.md](./docs/THEMING.md) for tokens, hydration safety, contrast, focus, and motion.`,
    theming: `### Scaffold configuration

- Provider: \`components/providers/theme-provider.tsx\`
- \`attribute="class"\`
- \`defaultTheme="system"\`
- \`enableSystem\` enabled

Do not hardcode theme-specific colours in components. Prefer semantic tokens. When expanding beyond system default, keep server and client markup consistent.`,
  }),
};
