import type { Addon, GeneratorContext } from "@arbitrat/core";

export async function applyAddonDocumentationAsync(
  ctx: GeneratorContext,
  addon: Addon,
): Promise<void> {
  const docs = addon.getDocumentation?.(ctx);
  if (!docs) {
    return;
  }
  if (docs.architecture) {
    await ctx.documentation.upsertAddonSection("docs/ARCHITECTURE.md", addon.id, docs.architecture);
  }
  if (docs.setup) {
    await ctx.documentation.upsertAddonSection("SETUP.md", addon.id, docs.setup);
  }
  if (docs.theming) {
    await ctx.documentation.upsertAddonSection("docs/THEMING.md", addon.id, docs.theming);
  }
  if (docs.internationalization) {
    await ctx.documentation.upsertAddonSection(
      "docs/INTERNATIONALIZATION.md",
      addon.id,
      docs.internationalization,
    );
  }
  if (docs.environment) {
    await ctx.documentation.upsertAddonSection("docs/ENVIRONMENT.md", addon.id, docs.environment);
  }
  if (docs.caching) {
    await ctx.documentation.upsertAddonSection("docs/CACHING.md", addon.id, docs.caching);
  }
  if (docs.seo) {
    await ctx.documentation.upsertAddonSection("docs/SEO.md", addon.id, docs.seo);
  }
  if (docs.integrations) {
    await ctx.documentation.upsertAddonSection("docs/INTEGRATIONS.md", addon.id, docs.integrations);
  }
}
