import type { FastifyReply, FastifyRequest } from "fastify";
import type { ErrorResponse } from "../types";

export const getSector = (
  request: FastifyRequest,
  reply: FastifyReply
): string | null => {
  const sector = (request.query as { sector?: string } | undefined)?.sector;
  if (!sector || sector.trim().length === 0) {
    reply.code(400);
    reply.send({ error: "bad_request", message: "sector es requerido" } satisfies ErrorResponse);
    return null;
  }

  const validSectors = request.server.config.sectors;
  if (validSectors && !validSectors.includes(sector)) {
    reply.code(400);
    reply.send({
      error: "bad_request",
      message: `sector inválido: ${sector}`,
      sector
    } satisfies ErrorResponse);
    return null;
  }

  return sector;
};
