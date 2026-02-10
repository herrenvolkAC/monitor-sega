import type { FastifyInstance } from "fastify";
import type { DetailResponse } from "../types";
import { buildMockDetail } from "../mocks";
import { getSector } from "./validation";

export const registerDetailRoutes = (fastify: FastifyInstance) => {
  fastify.get("/detail", async (request, reply) => {
    const sector = getSector(request, reply);
    if (!sector) return;

    const cacheKey = `detail:${sector}`;
    const cached = fastify.cache.get<DetailResponse>(cacheKey);
    if (cached) return cached;

    const data = await fastify.db.getDetail(sector);
    if (!data) {
      if (fastify.config.enableMockFallback) {
        const mock = buildMockDetail(sector);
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
