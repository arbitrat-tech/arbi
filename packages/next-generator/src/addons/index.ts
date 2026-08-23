import { AddonRegistry } from "@arbitrat/core";
import { dockerAddon } from "./docker.js";
import { i18nAddon } from "./i18n.js";
import { jestAddon } from "./jest.js";
import { prismaAddon } from "./prisma.js";
import { redisAddon } from "./redis.js";
import { sentryAddon } from "./sentry.js";
import { themingAddon } from "./theming.js";

export function createAddonsRegistry(): AddonRegistry {
  const registry = new AddonRegistry();
  registry.register(themingAddon);
  registry.register(jestAddon);
  registry.register(dockerAddon);
  registry.register(prismaAddon);
  registry.register(redisAddon);
  registry.register(i18nAddon);
  registry.register(sentryAddon);
  return registry;
}

export { AddonRegistry };
export type { Addon } from "@arbitrat/core";
