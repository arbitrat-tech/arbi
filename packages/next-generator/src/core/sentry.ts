import type { GeneratorContext } from "@arbitrat/core";

const SENTRY_OPTIONS = `{
  silent: true,
  sourcemaps: { disable: true },
}`;

/** Apply after all add-ons so \`withSentryConfig\` stays the outermost Next plugin. */
export async function wrapNextConfigWithSentry(ctx: GeneratorContext): Promise<void> {
  const candidates = ["next.config.ts", "next.config.mjs", "next.config.js"];
  for (const candidate of candidates) {
    if (!(await ctx.filesystem.exists(candidate))) {
      continue;
    }
    let source = await ctx.filesystem.read(candidate);
    if (source.includes("withSentryConfig")) {
      return;
    }
    if (!source.includes('from "@sentry/nextjs"') && !source.includes("from '@sentry/nextjs'")) {
      source = `import { withSentryConfig } from "@sentry/nextjs";\n${source}`;
    }
    source = source.replace(
      /export default ([^;\n]+)/,
      `export default withSentryConfig($1, ${SENTRY_OPTIONS})`,
    );
    await ctx.filesystem.write(candidate, source);
    return;
  }
}
