import type { DetailResponse, StatusResponse } from "./types";

const now = () => new Date().toISOString();

export const buildMockStatus = (sector: string): StatusResponse => ({
  sector,
  generatedAt: now(),
  replicationLagMinutes: null,
  kpis: [
    {
      key: "mock-kpi",
      label: "KPI de ejemplo",
      value: "sin datos",
      status: "amber"
    }
  ],
  notes: ["Datos mock: conectar vw_monitor_status para datos reales."]
});

export const buildMockDetail = (sector: string): DetailResponse => ({
  sector,
  generatedAt: now(),
  replicationLagMinutes: null,
  tables: [
    {
      key: "mock-table",
      title: "Tabla de ejemplo",
      columns: ["Campo", "Valor"],
      rows: [["Datos mock", "Conectar vw_monitor_detail"]]
    }
  ]
});
