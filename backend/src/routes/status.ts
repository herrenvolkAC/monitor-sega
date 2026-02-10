import type { FastifyInstance } from "fastify";
import type { StatusResponse } from "../types";
import { buildMockStatus } from "../mocks";
import { getSector } from "./validation";

export const registerStatusRoutes = (fastify: FastifyInstance) => {
  fastify.get("/status", async (request, reply) => {
    const sector = getSector(request, reply);
    if (!sector) return;

    const cacheKey = `status:${sector}`;
    const cached = fastify.cache.get<StatusResponse>(cacheKey);
    if (cached) return cached;

    const data = await fastify.db.getStatus(sector);
    if (!data) {
      if (fastify.config.enableMockFallback) {
        const mock = buildMockStatus(sector);
        fastify.cache.set(cacheKey, mock);
        return mock;
      }

      reply.code(404);
      return { error: "no_data", message: "Sin datos para el sector", sector };
    }

    fastify.cache.set(cacheKey, data);
    return data;
  });
};
