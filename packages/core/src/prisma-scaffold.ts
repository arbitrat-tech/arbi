import type { CommandRunner } from "./process.js";

export const PRISMA_VERSION = "7.9.1";

export const PRISMA_SCHEMA = `generator client {
  provider     = "prisma-client"
  output       = "../src/generated/prisma"
  moduleFormat = "cjs"
}

datasource db {
  provider = "postgresql"
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  createdAt DateTime @default(now())
}
`;

export const PRISMA_CONFIG = `import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/app",
  },
});
`;

export async function generatePrismaClient(runner: CommandRunner, cwd: string): Promise<void> {
  await runner.run("npx", ["prisma", "generate"], {
    cwd,
    env: {
      ...process.env,
      DATABASE_URL:
        process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/app",
    },
  });
}
