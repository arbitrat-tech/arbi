import type { Addon } from "@arbitrat/core";

export const dockerAddon: Addon = {
  id: "docker",
  name: "Docker",
  description: "Production Dockerfile with Next.js standalone output",
  apply: async (ctx) => {
    const nextConfigCandidates = ["next.config.ts", "next.config.mjs", "next.config.js"];
    let configPath: string | undefined;
    for (const candidate of nextConfigCandidates) {
      if (await ctx.filesystem.exists(candidate)) {
        configPath = candidate;
        break;
      }
    }
    if (configPath) {
      let config = await ctx.filesystem.read(configPath);
      if (!config.includes("output:")) {
        config = config.replace(
          /const nextConfig[^=]*=\s*\{/,
          (match) => `${match}\n  output: "standalone",`,
        );
        await ctx.filesystem.write(configPath, config);
      }
    }

    await ctx.filesystem.write(
      "Dockerfile",
      `FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
`,
    );

    await ctx.filesystem.write(
      ".dockerignore",
      `node_modules
.next
.git
.env
.env.*
README.md
docs
coverage
`,
    );

    await ctx.packageJson.save(ctx.filesystem);
  },
  getDocumentation: (ctx) => ({
    architecture: `### Docker

The image uses Next.js \`output: "standalone"\` and a multi-stage build. Do not copy \`.env\` into the image; inject secrets at runtime.`,
    setup: `### Docker

Build with \`docker build -t ${ctx.projectName} .\`. Provide Infisical/runtime secrets as container environment variables, not baked-in files. Do not copy \`.env\` into the image.`,
    integrations: `### Docker

Production image uses Next.js \`output: "standalone"\` and a multi-stage Dockerfile. Inject secrets at runtime. Review image size and layer caching when dependencies change.`,
  }),
};
