import { test } from "node:test";
import assert from "node:assert/strict";
import { buildServer } from "../src/server";
import type { StatusResponse, DetailResponse } from "../src/types";

const mockStatus = (sector: string): StatusResponse => ({
  sector,
  generatedAt: new Date().toISOString(),
  replicationLagMinutes: 1,
  kpis: [
    {
      key: "kpi",
      label: "KPI",
      value: 1,
      status: "green"
    }
  ]
});

const mockDetail = (sector: string): DetailResponse => ({
  sector,
  generatedAt: new Date().toISOString(),
  replicationLagMinutes: 2,
  tables: [
    {
      key: "table",
      title: "Tabla",
      columns: ["col"],
      rows: [["value"]]
    }
  ]
});

const mockDb = {
  getStatus: async (sector: string) => mockStatus(sector),
  getDetail: async (sector: string) => mockDetail(sector),
  close: async () => {}
};

const testConfig = {
  port: 3001,
  requestTimeoutMs: 5000,
  cacheTtlSeconds: 1,
  enableMockFallback: false,
  sectors: ["Premios"]
};

test("GET /health returns ok", async () => {
  const { fastify } = await buildServer({ config: testConfig, db: mockDb });
  const response = await fastify.inject({ method: "GET", url: "/health" });
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.json(), { ok: true });
  await fastify.close();
});

test("GET /status without sector returns 400", async () => {
  const { fastify } = await buildServer({ config: testConfig, db: mockDb });
  const response = await fastify.inject({ method: "GET", url: "/status" });
  assert.equal(response.statusCode, 400);
  await fastify.close();
});

test("GET /status with sector returns 200", async () => {
  const { fastify } = await buildServer({ config: testConfig, db: mockDb });
  const response = await fastify.inject({ method: "GET", url: "/status?sector=Premios" });
  assert.equal(response.statusCode, 200);
  const body = response.json();
  assert.equal(body.sector, "Premios");
  await fastify.close();
});
