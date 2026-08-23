import { describe, expect, it } from "vitest";
import { sanitizeProjectName, toPackageName } from "@arbitrat/core";

describe("names", () => {
  it("accepts a simple project name", () => {
    expect(sanitizeProjectName("my-app")).toBe("my-app");
    expect(toPackageName("My App")).toBe("my-app");
  });

  it("rejects empty and traversal names", () => {
    expect(() => sanitizeProjectName("")).toThrow();
    expect(() => sanitizeProjectName("../etc")).toThrow();
  });
});
