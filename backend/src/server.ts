import Fastify from "fastify";
import { loadConfig } from "./config";
import { createDatabase } from "./db";
import { MemoryCache } from "./cache";
import { registerHealthRoutes } from "./routes/health";
import { registerStatusRoutes } from "./routes/status";
import { registerDetailRoutes } from "./routes/detail";

type ServerOverrides = {
  config?: ReturnType<typeof loadConfig>;
  db?: Awaited<ReturnType<typeof createDatabase>>;
};

export const buildServer = async (overrides: ServerOverrides = {}) => {
  const config = overrides.config ?? loadConfig();
  const fastify = Fastify({ logger: true });
  const cache = new MemoryCache(config.cacheTtlSeconds * 1000);
  const db = overrides.db ?? (await createDatabase(config));

  fastify.decorate("config", config);
  fastify.decorate("cache", cache);
  fastify.decorate("db", db);

  fastify.addHook("onRequest", async (request) => {
    request.startTime = Date.now();
  });

  fastify.addHook("onResponse", async (request, reply) => {
    const duration = Date.now() - (request.startTime ?? Date.now());
    const sector = (request.query as { sector?: string } | undefined)?.sector;
    request.log.info(
      {
        method: request.method,
        url: request.url,
        statusCode: reply.statusCode,
        sector,
        durationMs: duration
      },
      "request completed"
    );
  });

  fastify.addHook("onError", async (request, _reply, error) => {
    const duration = Date.now() - (request.startTime ?? Date.now());
    const sector = (request.query as { sector?: string } | undefined)?.sector;
    request.log.error(
      {
        method: request.method,
        url: request.url,
        sector,
        durationMs: duration,
        err: error
      },
      "request error"
    );
  });

  registerHealthRoutes(fastify);
  registerStatusRoutes(fastify);
  registerDetailRoutes(fastify);

  fastify.addHook("onClose", async () => {
    if (!overrides.db) {
      await db.close();
    }
  });

  return { fastify, config };
};

const start = async () => {
  const { fastify, config } = await buildServer();
  try {
    await fastify.listen({ port: config.port, host: "0.0.0.0" });
  } catch (error) {
    fastify.log.error(error);
    process.exit(1);
  }
};

if (require.main === module) {
  start();
}

declare module "fastify" {
  interface FastifyInstance {
    config: ReturnType<typeof loadConfig>;
    cache: MemoryCache;
    db: Awaited<ReturnType<typeof createDatabase>>;
  }

  interface FastifyRequest {
    startTime?: number;
  }
}
