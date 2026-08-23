import { describe, expect, it } from "vitest";
import { upsertGeneratedSection, upsertNamedRegion } from "@arbitrat/core";

describe("documentation markers", () => {
  it("inserts a generated addon section", () => {
    const next = upsertGeneratedSection("# Arch\n", "prisma", "### Prisma\nHello");
    expect(next).toContain("<!-- GENERATED:ADDON:PRISMA:START -->");
    expect(next).toContain("### Prisma");
    expect(next).toContain("<!-- GENERATED:ADDON:PRISMA:END -->");
  });

  it("replaces an existing section without duplicating", () => {
    const first = upsertGeneratedSection("# Arch\n", "prisma", "one");
    const second = upsertGeneratedSection(first, "prisma", "two");
    expect(second.match(/GENERATED:ADDON:PRISMA:START/g)?.length).toBe(1);
    expect(second).toContain("two");
    expect(second).not.toContain("one");
  });

  it("preserves surrounding manual content", () => {
    const source = "# Title\n\nmanual intro\n\nfooter";
    const updated = upsertNamedRegion(
      source,
      "<!-- GENERATED:STACK:START -->",
      "<!-- GENERATED:STACK:END -->",
      "- Next.js",
    );
    expect(updated).toContain("manual intro");
    expect(updated).toContain("footer");
    expect(updated).toContain("- Next.js");
  });

  it("inserts addon docs before the add-ons region end", () => {
    const withRegion =
      "# Arch\n\n<!-- GENERATED:ADDONS:START -->\n<!-- GENERATED:ADDONS:END -->\n\nfooter";
    const inserted = upsertGeneratedSection(withRegion, "prisma", "### Prisma");
    expect(inserted.indexOf("### Prisma")).toBeLessThan(inserted.indexOf("footer"));
    expect(inserted).toContain("GENERATED:ADDONS:END");
  });
});
