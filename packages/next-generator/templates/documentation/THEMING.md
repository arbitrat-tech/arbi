# Theming

Theme, tokens, fonts, contrast, focus visibility, and reduced-motion expectations that affect Lighthouse Accessibility and Best Practices scores.

Contribution entry point: [CONTRIBUTING.md](../CONTRIBUTING.md). Architecture context: [ARCHITECTURE.md](./ARCHITECTURE.md). Markup and accessibility: [SEO.md](./SEO.md).

CSS strategy for this scaffold: **{{CSS_STRATEGY}}**.

---

## Theme Modes

When the theming add-on is selected, `next-themes` provides light, dark, and system modes via a class on `<html>`. `<html>` must include `suppressHydrationWarning` so the theme bootstrap script does not cause hydration mismatches.

### Hydration safety

Server-rendered and client-rendered output must stay consistent. Be careful with theme detection, `window`, `document`, random values, and timestamps. Do not render theme-dependent UI that disagrees with the server markup before theme state is available.

**Scaffold rules that prevent the common first-load warning:**

- Put `next/font` CSS variables and `className` on `<body>`, not `<html>`. `next-themes` mutates the `<html>` class list before hydration; sharing that attribute with font classes causes mismatches.
- Keep `<html suppressHydrationWarning>`.
- Use `disableTransitionOnChange` on the provider.
- If you call `useTheme()`, wait until the client has mounted before branching UI on `theme` / `resolvedTheme`.

---

## Design Tokens

Do not hardcode theme-specific colours in components. Prefer semantic tokens (`background`, `foreground`, `primary`, `muted`, `border`, `destructive`) when tokens exist.

---

## Fonts

Use `next/font` for application fonts. Load only required families and weights.

The scaffold home page uses **Zain** for the `arbitrat.` wordmark and **DM Sans** for body copy and the tagline “From Creation to Solution”. Keep those families on the starter screen; application UI may continue to use DM Sans as the default body font.

---

## Contrast, focus, and motion

- Meet WCAG AA contrast for text and interactive controls.
- Visible focus states are required.
- Honour `prefers-reduced-motion`.

<!-- GENERATED:ADDONS:START -->
<!-- GENERATED:ADDONS:END -->
