import type { FileSystemService, PackageJsonManager } from "@arbitrat/core";
import { PRISMA_CONFIG, PRISMA_SCHEMA, PRISMA_VERSION } from "@arbitrat/core";

export async function applyNestAddons(options: {
  filesystem: FileSystemService;
  packageJson: PackageJsonManager;
  selectedAddons: string[];
  projectName: string;
}): Promise<void> {
  const { filesystem, packageJson, selectedAddons, projectName } = options;

  if (selectedAddons.includes("prisma")) {
    packageJson.addDependency("@prisma/client", PRISMA_VERSION);
    packageJson.addDependency("@prisma/adapter-pg", PRISMA_VERSION);
    packageJson.addDependency("pg", "^8.16.3");
    packageJson.addDevDependency("prisma", PRISMA_VERSION);
    packageJson.addDevDependency("@types/pg", "^8.15.5");
    packageJson.scripts.add("prisma:generate", "prisma generate");
    packageJson.scripts.add("prisma:migrate", "prisma migrate dev");
    await filesystem.write("prisma/schema.prisma", PRISMA_SCHEMA);
    await filesystem.write("prisma.config.ts", PRISMA_CONFIG);
    await filesystem.write(
      "src/prisma/prisma.service.ts",
      `import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    const connectionString =
      process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/app";
    super({ adapter: new PrismaPg({ connectionString }) });
  }

  async onModuleInit(): Promise<void> {
    if (!process.env.DATABASE_URL) {
      return;
    }
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
`,
    );
    await filesystem.write(
      "src/prisma/prisma.module.ts",
      `import { Global, Module } from "@nestjs/common";
import { PrismaService } from "./prisma.service";

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
`,
    );
    await filesystem.write(
      "src/modules/users/user.repository.ts",
      `import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import type { User } from "./user.schema";

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<User[]> {
    return this.prisma.user.findMany();
  }
}
`,
    );
  }

  if (selectedAddons.includes("redis")) {
    packageJson.addDependency("redis", "^5.8.2");
    await filesystem.write(
      "src/redis/redis.service.ts",
      `import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { createClient, type RedisClientType } from "redis";

@Injectable()
export class RedisService implements OnModuleDestroy {
  private client: RedisClientType | undefined;

  async getClient(): Promise<RedisClientType> {
    if (!this.client) {
      const url = process.env.REDIS_URL;
      if (!url) {
        throw new Error("REDIS_URL is not set.");
      }
      this.client = createClient({ url });
      await this.client.connect();
    }
    return this.client;
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client?.isOpen) {
      await this.client.quit();
    }
  }
}
`,
    );
  }

  if (selectedAddons.includes("docker")) {
    await filesystem.write(
      "Dockerfile",
      `FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json* pnpm-lock.yaml* ./
RUN npm ci || pnpm install --frozen-lockfile
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
EXPOSE 3001
CMD ["node", "dist/main.js"]
`,
    );
  }

  if (selectedAddons.includes("jest")) {
    packageJson.addDevDependency("jest", "^30.0.5");
    packageJson.addDevDependency("@types/jest", "^30.0.0");
    packageJson.addDevDependency("ts-jest", "^29.4.1");
    packageJson.scripts.add("test", "jest");
    packageJson.scripts.add("test:watch", "jest --watch");
    await filesystem.write(
      "src/example.spec.ts",
      `describe("scaffold", () => {
  it("runs tests", () => {
    expect(1 + 1).toBe(2);
  });
});
`,
    );
  }

  if (selectedAddons.includes("sentry")) {
    packageJson.addDependency("@sentry/node", "^10.8.0");
    await filesystem.write(
      "src/instrument.ts",
      `import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  enabled: Boolean(process.env.SENTRY_DSN),
});
`,
    );
  }


  if (selectedAddons.includes("prisma") && await filesystem.exists("src/app.module.ts")) {
    let moduleSource = await filesystem.read("src/app.module.ts");
    if (!moduleSource.includes("PrismaModule")) {
      moduleSource = `import { PrismaModule } from "./prisma/prisma.module";\n${moduleSource}`;
      moduleSource = moduleSource.replace("imports: [", "imports: [PrismaModule, ");
      await filesystem.write("src/app.module.ts", moduleSource);
    }
  }
  if (selectedAddons.includes("sentry") && await filesystem.exists("src/main.ts")) {
    let main = await filesystem.read("src/main.ts");
    if (!main.includes("./instrument")) {
      main = `import "./instrument";\n${main}`;
      await filesystem.write("src/main.ts", main);
    }
  }

  void projectName;
}
