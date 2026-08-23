# Internationalization

Internationalization is an architectural concern. Do not implement language behaviour ad hoc inside individual pages or components.

Contribution entry point: [CONTRIBUTING.md](../CONTRIBUTING.md). Locale-aware SEO details: [SEO.md](./SEO.md).

When the i18n add-on is selected, the application uses **next-intl**. Configuration lives in `lib/i18n/`. Locale detection and redirection belong in `proxy.ts` (the current Next.js request interceptor; do not add `middleware.ts`). Translation logic must not live in the proxy.

---

## Locale-Based Routing

Public routes should be locale-prefixed when i18n is enabled:

```text
/en
/en/about
```

Locale detection and redirection belong at the routing/`proxy.ts` layer. Translation logic must not live there.

---

## Translation Dictionaries

Static user-facing copy lives in `messages/{locale}.json`. Dictionaries must share the same key structure across locales. Keys describe meaning or purpose, not language.

Do not hardcode user-facing copy in components when dictionaries exist.

---

<!-- GENERATED:ADDONS:START -->
<!-- GENERATED:ADDONS:END -->
