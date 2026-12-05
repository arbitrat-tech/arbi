import type { Addon } from "@arbitrat/core";

function layoutHasThemeProvider(source: string): boolean {
  return (
    source.includes("ThemeProvider") &&
    source.includes("@/components/providers/theme-provider")
  );
}

/** Remove a `className={...}` attribute with nested braces (next/font template literals). */
export function stripClassNameAttr(attrs: string): { cleaned: string; classExpr?: string } {
  const marker = "className=";
  const idx = attrs.indexOf(marker);
  if (idx === -1) {
    return { cleaned: attrs.trim() };
  }

  let i = idx + marker.length;
  while (i < attrs.length && /\s/.test(attrs[i]!)) {
    i += 1;
  }
  if (attrs[i] !== "{") {
    return { cleaned: attrs.trim() };
  }

  let depth = 0;
  const exprStart = i + 1;
  for (; i < attrs.length; i += 1) {
    const ch = attrs[i]!;
    if (ch === "{") {
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth === 0) {
        const classExpr = attrs.slice(exprStart, i).trim();
        const cleaned = `${attrs.slice(0, idx)}${attrs.slice(i + 1)}`.trim();
        return { cleaned, classExpr };
      }
    }
  }

  return { cleaned: attrs.trim() };
}

function unwrapClassExpr(expr: string): { kind: "template" | "value"; value: string } {
  const trimmed = expr.trim();
  if (trimmed.startsWith("`") && trimmed.endsWith("`") && trimmed.length >= 2) {
    return { kind: "template", value: trimmed.slice(1, -1) };
  }
  return { kind: "value", value: trimmed };
}

/** Merge html font className expr into an optional body className expr. */
export function mergeClassExprs(fontExpr: string, bodyExpr?: string): string {
  if (!bodyExpr) {
    return fontExpr;
  }
  const font = unwrapClassExpr(fontExpr);
  const body = unwrapClassExpr(bodyExpr);
  const fontPart = font.kind === "template" ? font.value : `\${${font.value}}`;
  const bodyPart = body.kind === "template" ? body.value : `\${${body.value}}`;
  return `\`${fontPart} ${bodyPart}\``;
}

function formatAttrs(cleaned: string): string {
  const trimmed = cleaned.trim();
  if (!trimmed) {
    return "";
  }
  return trimmed.startsWith(" ") ? trimmed : ` ${trimmed}`;
}

/**
 * Patch root layout for next-themes hydration safety:
 * - font CSS variables stay on <body>
 * - <html> has suppressHydrationWarning and no className (next-themes owns it)
 * - ThemeProvider wraps the body children
 */
export function applyThemeProviderToLayout(layout: string): string {
  let next = layout;

  if (!next.includes("@/components/providers/theme-provider")) {
    next = `import { ThemeProvider } from "@/components/providers/theme-provider";\n${next}`;
  }

  let movedFontExpr: string | undefined;

  next = next.replace(/<html([^>]*)>/, (_full, rawAttrs: string) => {
    const { cleaned, classExpr } = stripClassNameAttr(String(rawAttrs));
    movedFontExpr = classExpr;
    const withoutSuppress = cleaned.replace(/\ssuppressHydrationWarning\b/g, "").trim();
    return `<html${formatAttrs(withoutSuppress)} suppressHydrationWarning>`;
  });

  if (movedFontExpr) {
    next = next.replace(/<body([^>]*)>/, (_full, rawAttrs: string) => {
      const { cleaned, classExpr: bodyClass } = stripClassNameAttr(String(rawAttrs));
      if (bodyClass?.includes(movedFontExpr!)) {
        return `<body${formatAttrs(cleaned)} className={${bodyClass}}>`;
      }
      const merged = mergeClassExprs(movedFontExpr!, bodyClass);
      return `<body${formatAttrs(cleaned)} className={${merged}}>`;
    });
  }

  if (!next.includes("<ThemeProvider>")) {
    next = next.replace(/<body([^>]*)>/, `<body$1>\n        <ThemeProvider>`);
  }
  if (!next.includes("</ThemeProvider>")) {
    next = next.replace("</body>", "        </ThemeProvider>\n      </body>");
  }

  return next;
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
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
`,
    );

    const layoutPath = "app/layout.tsx";
    let layout = await ctx.filesystem.read(layoutPath);
    if (!layoutHasThemeProvider(layout)) {
      layout = applyThemeProviderToLayout(layout);
      await ctx.filesystem.write(layoutPath, layout);
    } else if (!layout.includes("suppressHydrationWarning")) {
      layout = layout.replace(/<html([^>]*)>/, (_full, attrs: string) => {
        const cleaned = String(attrs).replace(/\ssuppressHydrationWarning\b/g, "");
        return `<html${cleaned} suppressHydrationWarning>`;
      });
      await ctx.filesystem.write(layoutPath, layout);
    }

    await ctx.packageJson.save(ctx.filesystem);
  },
  getDocumentation: () => ({
    architecture: `### Theming

Theme management uses \`next-themes\` with class-based light/dark/system modes. The provider lives in \`components/providers/theme-provider.tsx\` and must keep the client boundary small. Font CSS variables belong on \`<body>\`; \`<html>\` keeps \`suppressHydrationWarning\` so the theme bootstrap script does not fight next/font classes during hydration.`,
    setup: `### Theming

No extra environment variables are required. Follow [docs/THEMING.md](./docs/THEMING.md) for tokens, hydration safety, contrast, focus, and motion.`,
    theming: `### Scaffold configuration

- Provider: \`components/providers/theme-provider.tsx\`
- \`attribute="class"\`
- \`defaultTheme="system"\`
- \`enableSystem\` enabled
- \`disableTransitionOnChange\` enabled
- Font variables on \`<body>\`, not \`<html>\`

Do not hardcode theme-specific colours in components. Prefer semantic tokens. Do not read \`useTheme().theme\` during SSR without a mounted guard.`,
  }),
};
