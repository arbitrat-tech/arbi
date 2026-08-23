# SEO, Semantic HTML, and Accessibility

This document defines project standards for semantic HTML, accessibility-oriented markup behaviour, Next.js metadata, and related SEO practices.

It is the single source of truth for markup structure, interactive accessibility expectations tied to HTML, and metadata. Contribution workflow lives in [CONTRIBUTING.md](../CONTRIBUTING.md). Locale-specific metadata: [INTERNATIONALIZATION.md](./INTERNATIONALIZATION.md). Visual tokens, focus, contrast, fonts, and reduced motion: [THEMING.md](./THEMING.md).

> Principle: HTML describes meaning and structure. CSS controls appearance. Metadata describes the page accurately and must never invent content that is not present on the page. Accessibility is implemented during component development, not as a final audit-only step.

---

## General Principles

1. Prefer semantic elements over generic `<div>` and `<span>`.
2. Choose elements for meaning, not default appearance.
3. Do not select heading levels based on font size.
4. Use `<a>` (or Next.js `<Link>`) for navigation and `<button>` for actions.
5. Maintain a logical heading hierarchy and landmark structure.
6. Provide meaningful `alt` text for informative images; use empty `alt` for decorative images.
7. Keep important content in server-rendered HTML rather than injecting it only after client-side JavaScript.
8. SEO markup must accurately represent visible content.
9. Prefer native interactive controls; add ARIA only when native semantics are insufficient.

---

## Page Document Structure

```html
<body>
  <header>
    <nav aria-label="Primary navigation"></nav>
  </header>
  <main><!-- Page-specific content --></main>
  <footer><!-- Site footer --></footer>
</body>
```

---

## Metadata

Use the App Router `metadata` / `generateMetadata` APIs for title, description, robots, canonical URLs, Open Graph, and Twitter/X. Prefer absolute image URLs. Configure `app/robots.ts` and `app/sitemap.ts` when the site is public.

Do not keyword-stuff headings, links, URLs, or `alt` text.

---

## Structured data

Add JSON-LD for content types that benefit from rich results when the visible page content supports it.

---

## Images and performance

Use `next/image` with explicit dimensions or fill + sizes. Watch Core Web Vitals (LCP, INP, CLS). See [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## WCAG AA

All new UI must satisfy WCAG AA: semantic HTML, keyboard accessibility, visible focus, appropriate ARIA only when needed, image `alt` text, and accessible forms.

<!-- GENERATED:ADDONS:START -->
<!-- GENERATED:ADDONS:END -->
