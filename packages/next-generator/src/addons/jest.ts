import type { Addon } from "@arbitrat/core";

export const jestAddon: Addon = {
  id: "jest",
  name: "Jest",
  description: "Unit testing with Jest and Next.js",
  apply: async (ctx) => {
    ctx.packageJson.addDevDependency("jest", "^30.0.5");
    ctx.packageJson.addDevDependency("@types/jest", "^30.0.0");
    ctx.packageJson.addDevDependency("ts-node", "^10.9.2");
    ctx.packageJson.scripts.add("test", "jest");
    ctx.packageJson.scripts.add("test:watch", "jest --watch");

    await ctx.filesystem.write(
      "jest.config.ts",
      `import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

const config: Config = {
  testEnvironment: "node",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  testMatch: ["**/*.test.ts", "**/*.test.tsx"],
};

export default createJestConfig(config);
`,
    );

    await ctx.filesystem.write("jest.setup.ts", `// Shared Jest setup.\n`);
    await ctx.filesystem.write(
      "lib/example.test.ts",
      `describe("scaffold", () => {
  it("runs tests", () => {
    expect(1 + 1).toBe(2);
  });
});
`,
    );

    await ctx.packageJson.save(ctx.filesystem);
  },
  getDocumentation: () => ({
    architecture: `### Jest

Jest is configured with \`next/jest\`. Place tests next to source as \`*.test.ts\` or under a \`__tests__\` directory.`,
    setup: `### Jest

Run \`npm test\` (Infisical-wrapped). Add \`jest.setup.ts\` helpers instead of duplicating configuration.`,
  }),
};
