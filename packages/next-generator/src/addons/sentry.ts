import { templatePath } from "../core/paths.js";
import type { Addon } from "@arbitrat/core";

export const sentryAddon: Addon = {
  id: "sentry",
  name: "Sentry",
  description: "Error monitoring with @sentry/nextjs",
  apply: async (ctx) => {
    ctx.packageJson.addDependency("@sentry/nextjs", "^10.8.0");

    const files: Array<[string, string]> = [
      ["sentry/instrumentation.ts", "instrumentation.ts"],
      ["sentry/instrumentation-client.ts", "instrumentation-client.ts"],
      ["sentry/sentry.server.config.ts", "sentry.server.config.ts"],
      ["sentry/sentry.edge.config.ts", "sentry.edge.config.ts"],
      ["lib/monitoring/sentry.ts", "lib/monitoring/sentry.ts"],
    ];

    for (const [from, to] of files) {
      await ctx.filesystem.copyFrom(templatePath(from), to);
    }

    await ctx.filesystem.write(
      "lib/monitoring/report.ts",
      `export { addUiBreadcrumb, captureException } from "./sentry";
`,
    );

    await ctx.packageJson.save(ctx.filesystem);
  },
  getDocumentation: () => ({
    architecture: `### Sentry

\`@sentry/nextjs\` is wired through \`instrumentation.ts\`, \`instrumentation-client.ts\`, \`sentry.server.config.ts\`, and \`sentry.edge.config.ts\`. \`next.config\` is wrapped with \`withSentryConfig\` after other Next plugins so Sentry stays outermost.

App code reports through \`lib/monitoring/report.ts\`, which re-exports \`lib/monitoring/sentry.ts\`.`,
    setup: `### Sentry

Set \`NEXT_PUBLIC_SENTRY_DSN\` in Infisical when you want error reporting. Leave it empty to keep Sentry disabled. Do not commit source-map upload tokens.`,
    environment: `### Sentry

| Variable | Description | Development Source | Production Source |
| --- | --- | --- | --- |
| \`NEXT_PUBLIC_SENTRY_DSN\` | Public Sentry DSN. Leave empty to disable Sentry. | Infisical (\`development\`) | Infisical (\`production\`) |`,
    integrations: `### Sentry

- Server/edge init: \`sentry.server.config.ts\`, \`sentry.edge.config.ts\`
- Registration: \`instrumentation.ts\`, \`instrumentation-client.ts\`
- App helper: \`lib/monitoring/sentry.ts\` (exported via \`lib/monitoring/report.ts\`)
- Next config is wrapped with \`withSentryConfig\`

With an empty DSN, Sentry stays disabled.`,
  }),
};
