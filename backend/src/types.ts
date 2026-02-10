export type StatusKpi = {
  key: string;
  label: string;
  value: string | number | null;
  unit?: string;
  status: "green" | "amber" | "red";
};

export type StatusResponse = {
  sector: string;
  generatedAt: string;
  replicationLagMinutes: number | null;
  kpis: StatusKpi[];
  notes?: string[];
};

export type DetailTable = {
  key: string;
  title: string;
  columns: string[];
  rows: Array<Array<string | number | null>>;
};

export type DetailResponse = {
  sector: string;
  generatedAt: string;
  replicationLagMinutes: number | null;
  tables: DetailTable[];
};

export type ErrorResponse = {
  error: string;
  message: string;
  sector?: string;
};
