import type { Addon } from "@arbitrat/core";
import { PRISMA_CONFIG, PRISMA_SCHEMA, PRISMA_VERSION } from "@arbitrat/core";

export const prismaAddon: Addon = {
  id: "prisma",
  name: "Prisma",
  description: "Prisma ORM used from feature-module repositories",
  apply: async (ctx) => {
    ctx.packageJson.addDependency("@prisma/client", PRISMA_VERSION);
    ctx.packageJson.addDependency("@prisma/adapter-pg", PRISMA_VERSION);
    ctx.packageJson.addDependency("pg", "^8.16.3");
    ctx.packageJson.addDevDependency("prisma", PRISMA_VERSION);
    ctx.packageJson.addDevDependency("@types/pg", "^8.15.5");
    ctx.packageJson.addDevDependency("dotenv", "^16.4.7");
    ctx.packageJson.scripts.add("prisma:generate", "prisma generate");
    ctx.packageJson.scripts.add("prisma:migrate", "prisma migrate dev");
    ctx.packageJson.scripts.add("prisma:studio", "prisma studio");

    await ctx.filesystem.write("prisma/schema.prisma", PRISMA_SCHEMA);
    await ctx.filesystem.write("prisma.config.ts", PRISMA_CONFIG);

    await ctx.filesystem.write(
      "lib/db/prisma.ts",
      `import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/src/generated/prisma/client";

const connectionString =
  process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/app";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
`,
    );

    await ctx.filesystem.write(
      "src/modules/users/user.repository.ts",
      `import { prisma } from "@/lib/db/prisma";
import type { User } from "./user.schema";

export const userRepository = {
  async list(): Promise<User[]> {
    return prisma.user.findMany();
  },
};
`,
    );

    await ctx.packageJson.save(ctx.filesystem);
  },
  getDocumentation: () => ({
    architecture: `### Prisma

Prisma lives in \`lib/db/prisma.ts\`. Feature repositories such as \`src/modules/users/user.repository.ts\` are the only modules that import it. Route handlers call controllers; controllers call services; services call repositories.

Post-merge runs \`npx prisma generate\` after \`npm install\`.`,
    setup: `### Prisma

Set \`DATABASE_URL\` in Infisical (do not put the connection string in \`.env\`). Run \`npm run prisma:migrate\` for migrations and \`npm run prisma:generate\` after schema changes.`,
    environment: `### Prisma

| Variable         | Description                         | Development Source        | Production Source                         |
| ---------------- | ----------------------------------- | ------------------------- | ----------------------------------------- |
| \`DATABASE_URL\` | PostgreSQL connection string.       | Infisical (\`development\`) | Infisical (\`production\`) / runtime env |`,
  }),
};
