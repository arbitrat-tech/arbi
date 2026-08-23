import type { Addon, GeneratorContext } from "@arbitrat/core";

function parseLocales(config: Record<string, unknown> | undefined): {
  locales: string[];
  defaultLocale: string;
} {
  const localesRaw = config?.locales;
  const locales =
    typeof localesRaw === "string"
      ? localesRaw
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : Array.isArray(localesRaw)
        ? localesRaw.map(String)
        : ["en"];
  const defaultLocale =
    typeof config?.defaultLocale === "string" && locales.includes(config.defaultLocale)
      ? config.defaultLocale
      : (locales[0] ?? "en");
  return { locales, defaultLocale };
}

export const i18nAddon: Addon = {
  id: "i18n",
  name: "Internationalization",
  description: "App Router i18n with next-intl",
  prompts: async () => {
    return {
      locales: "en",
      defaultLocale: "en",
    };
  },
  apply: async (ctx) => {
    const { locales, defaultLocale } = parseLocales(ctx.addonConfig.i18n);
    ctx.packageJson.addDependency("next-intl", "^4.3.4");

    await ctx.filesystem.write(
      "lib/i18n/config.ts",
      `export const locales = ${JSON.stringify(locales)} as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = ${JSON.stringify(defaultLocale)};
`,
    );

    await ctx.filesystem.write(
      "lib/i18n/request.ts",
      `import { getRequestConfig } from "next-intl/server";
import { defaultLocale, locales, type Locale } from "./config";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale: Locale = locales.includes(requested as Locale)
    ? (requested as Locale)
    : defaultLocale;
  return {
    locale,
    messages: (await import(\`../../messages/\${locale}.json\`)).default,
  };
});
`,
    );

    for (const locale of locales) {
      await ctx.filesystem.write(
        `messages/${locale}.json`,
        JSON.stringify({ Home: { title: `Home (${locale})` } }, null, 2) + "\n",
      );
    }

    const nextConfigCandidates = ["next.config.ts", "next.config.mjs", "next.config.js"];
    for (const candidate of nextConfigCandidates) {
      if (await ctx.filesystem.exists(candidate)) {
        let config = await ctx.filesystem.read(candidate);
        if (!config.includes("next-intl")) {
          config = `import createNextIntlPlugin from "next-intl/plugin";\n\nconst withNextIntl = createNextIntlPlugin("./lib/i18n/request.ts");\n${config}`;
          config = config.replace(
            /export default nextConfig/,
            "export default withNextIntl(nextConfig)",
          );
          await ctx.filesystem.write(candidate, config);
        }
        break;
      }
    }

    await ctx.filesystem.write(
      "proxy.ts",
      `import createMiddleware from "next-intl/middleware";
import { defaultLocale, locales } from "@/lib/i18n/config";

export default createMiddleware({
  locales,
  defaultLocale,
});

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\\\..*).*)"],
};
`,
    );

    await ctx.filesystem.write(
      "lib/i18n/routing.ts",
      `import { defineRouting } from "next-intl/routing";
import { defaultLocale, locales } from "./config";

export const routing = defineRouting({
  locales,
  defaultLocale,
});
`,
    );

    await ctx.filesystem.write(
      "lib/i18n/navigation.ts",
      `import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

export const { Link, redirect, usePathname, useRouter } = createNavigation(routing);
`,
    );

    await relocatePagesUnderLocale(ctx);

    await ctx.packageJson.save(ctx.filesystem);
  },
  getDocumentation: (ctx) => {
    const { locales, defaultLocale } = parseLocales(ctx.addonConfig.i18n);
    return {
      architecture: `### Internationalization

\`next-intl\` handles App Router locales (${locales.join(", ")}). Default locale is \`${defaultLocale}\`. Pages live under \`app/[locale]/\`. Keep messages in \`messages/{locale}.json\` and request config in \`lib/i18n/\`. Request interception lives in \`proxy.ts\`. Do not implement language behaviour ad hoc inside individual pages. API routes stay under \`app/api/\` (not localized).`,
      setup: `### Internationalization

Locales: ${locales.join(", ")}. Default: \`${defaultLocale}\`. Add translation JSON files when introducing a locale. See [docs/INTERNATIONALIZATION.md](./docs/INTERNATIONALIZATION.md).`,
      internationalization: `### Scaffold configuration

- Locales: ${locales.map((locale) => `\`${locale}\``).join(", ")}
- Default locale: \`${defaultLocale}\`
- Pages: \`app/[locale]/\`
- Dictionaries: \`messages/{locale}.json\`
- Request config: \`lib/i18n/request.ts\`
- Proxy: \`proxy.ts\`

Dictionaries must share the same key structure across locales. Keys describe meaning, not language.`,
      seo: `### Localization

Generate locale-aware \`alternates.languages\` metadata and equivalent hreflang URLs for each locale. Avoid indexing duplicate content across default and prefixed routes. Keep [docs/SEO.md](./SEO.md) aligned when localization behaviour changes.`,
    };
  },
};

async function relocatePagesUnderLocale(ctx: GeneratorContext): Promise<void> {
  if (await ctx.filesystem.exists("app/[locale]/page.tsx")) {
    return;
  }

  if (await ctx.filesystem.exists("app/page.tsx")) {
    await ctx.filesystem.move("app/page.tsx", "app/[locale]/page.tsx");
  }
  if (await ctx.filesystem.exists("app/page.module.css")) {
    await ctx.filesystem.move("app/page.module.css", "app/[locale]/page.module.css");
  }

  await ctx.filesystem.write(
    "app/[locale]/layout.tsx",
    `import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { locales } from "@/lib/i18n/config";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages();
  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
`,
  );
}
