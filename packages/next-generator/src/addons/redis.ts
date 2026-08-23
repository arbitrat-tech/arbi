import type { Addon } from "@arbitrat/core";

export const redisAddon: Addon = {
  id: "redis",
  name: "Redis",
  description: "Redis client in lib, used from feature modules",
  apply: async (ctx) => {
    ctx.packageJson.addDependency("redis", "^5.8.2");

    await ctx.filesystem.write(
      "lib/redis.ts",
      `import { createClient, type RedisClientType } from "redis";

const globalForRedis = globalThis as unknown as { redis?: RedisClientType };

export function getRedis(): RedisClientType {
  if (!globalForRedis.redis) {
    const url = process.env.REDIS_URL;
    if (!url) {
      throw new Error("REDIS_URL is not set.");
    }
    globalForRedis.redis = createClient({ url });
  }
  return globalForRedis.redis;
}

export async function connectRedis(): Promise<RedisClientType> {
  const client = getRedis();
  if (!client.isOpen) {
    await client.connect();
  }
  return client;
}
`,
    );

    await ctx.filesystem.write(
      "src/modules/users/user.redis.ts",
      `import { getRedis } from "@/lib/redis";
import type { User } from "./user.schema";

const LIST_KEY = "users:list";

export const userRedis = {
  async getCachedList(): Promise<User[] | null> {
    const raw = await getRedis().get(LIST_KEY);
    return raw ? (JSON.parse(raw) as User[]) : null;
  },

  async setCachedList(users: User[]): Promise<void> {
    await getRedis().set(LIST_KEY, JSON.stringify(users), { EX: 60 });
  },
};
`,
    );

    await ctx.filesystem.write(
      "src/modules/users/user.service.ts",
      `import { userRedis } from "./user.redis";
import { userRepository } from "./user.repository";

export const userService = {
  async list() {
    const cached = await userRedis.getCachedList();
    if (cached) {
      return cached;
    }
    const users = await userRepository.list();
    await userRedis.setCachedList(users);
    return users;
  },
};
`,
    );

    if (await ctx.filesystem.exists("src/modules/users/index.ts")) {
      const barrel = await ctx.filesystem.read("src/modules/users/index.ts");
      if (!barrel.includes("userRedis")) {
        await ctx.filesystem.write(
          "src/modules/users/index.ts",
          `${barrel.trimEnd()}\nexport { userRedis } from "./user.redis";\n`,
        );
      }
    }

    await ctx.packageJson.save(ctx.filesystem);
  },
  getDocumentation: () => ({
    architecture: `### Redis

The Redis client lives in \`lib/redis.ts\`. Feature cache helpers such as \`src/modules/users/user.redis.ts\` are the only module-level Redis usage. Do not call Redis from React components.`,
    setup: `### Redis

Set \`REDIS_URL\` in Infisical (for example \`redis://127.0.0.1:6379\`). Run a local Redis instance separately; this add-on does not vendor a cloud provider.`,
    environment: `### Redis

| Variable     | Description                         | Development Source        | Production Source                         |
| ------------ | ----------------------------------- | ------------------------- | ----------------------------------------- |
| \`REDIS_URL\`  | Redis connection URL.               | Infisical (\`development\`) | Infisical (\`production\`) / runtime env |`,
    caching: `### Redis

Document key prefixes, TTLs, and invalidation here as the application grows. Do not cache without an invalidation story.`,
  }),
};
