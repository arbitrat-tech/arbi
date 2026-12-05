import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@arbitrat/core": path.resolve("packages/core/src/index.ts"),
      "@arbitrat/next-generator": path.resolve("packages/next-generator/src/index.ts"),
      "@arbitrat/nest-generator": path.resolve("packages/nest-generator/src/index.ts"),
      "@arbitrat/go-generator": path.resolve("packages/go-generator/src/index.ts"),
    },
  },
  test: {
    include: ["packages/*/tests/**/*.test.ts", "packages/*/src/**/*.test.ts"],
    environment: "node",
  },
});
