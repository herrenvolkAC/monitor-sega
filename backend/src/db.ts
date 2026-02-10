import sql from "mssql";
import type { Config } from "./config";
import type { DetailResponse, StatusResponse } from "./types";

export type Database = {
  getStatus: (sector: string) => Promise<StatusResponse | null>;
  getDetail: (sector: string) => Promise<DetailResponse | null>;
  close: () => Promise<void>;
};

const parseJson = <T>(value: unknown): T | undefined => {
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return undefined;
    }
  }
  if (typeof value === "object" && value !== null) {
    return value as T;
  }
  return undefined;
};

const normalizeGeneratedAt = (value: unknown): string => {
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "string") {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }
  return new Date().toISOString();
};

const normalizeReplicationLag = (value: unknown): number | null => {
  if (value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const isMissingViewError = (error: unknown): boolean => {
  if (error instanceof Error) {
    return error.message.includes("Invalid object name") || error.message.includes("does not exist");
  }
  return false;
};

export const createDatabase = async (config: Config): Promise<Database> => {
  if (!config.mssqlConnectionString && !config.mssqlConfig) {
    throw new Error("Missing MSSQL connection configuration.");
  }

  const pool = new sql.ConnectionPool({
    connectionString: config.mssqlConnectionString,
    ...config.mssqlConfig,
    options: {
      enableArithAbort: true,
      ...(config.mssqlConfig?.options ?? {})
    },
    requestTimeout: config.requestTimeoutMs
  });

  await pool.connect();

  const getStatus = async (sector: string): Promise<StatusResponse | null> => {
    try {
      const result = await pool
        .request()
        .input("sector", sql.VarChar(120), sector)
        .query(
          `SELECT sector,
                  generated_at,
                  replication_lag_minutes,
                  kpis_json,
                  notes_json
             FROM vw_monitor_status
            WHERE sector = @sector`
        );

      const row = result.recordset[0];
      if (!row) return null;

      const kpis =
        parseJson<StatusResponse["kpis"]>(row.kpis_json) ??
        result.recordset.map((item) => ({
          key: String(item.kpi_key ?? item.key ?? ""),
          label: String(item.kpi_label ?? item.label ?? ""),
          value: item.kpi_value ?? item.value ?? null,
          unit: item.kpi_unit ?? item.unit ?? undefined,
          status: (item.kpi_status ?? item.status ?? "green") as StatusResponse["kpis"][number]["status"]
        }));

      const notes = parseJson<string[]>(row.notes_json) ?? undefined;

      return {
        sector: String(row.sector ?? sector),
        generatedAt: normalizeGeneratedAt(row.generated_at),
        replicationLagMinutes: normalizeReplicationLag(row.replication_lag_minutes),
        kpis,
        notes
      };
    } catch (error) {
      if (config.enableMockFallback || isMissingViewError(error)) {
        return null;
      }
      throw error;
    }
  };

  const getDetail = async (sector: string): Promise<DetailResponse | null> => {
    try {
      const result = await pool
        .request()
        .input("sector", sql.VarChar(120), sector)
        .query(
          `SELECT sector,
                  generated_at,
                  replication_lag_minutes,
                  tables_json
             FROM vw_monitor_detail
            WHERE sector = @sector`
        );

      const row = result.recordset[0];
      if (!row) return null;

      const tables =
        parseJson<DetailResponse["tables"]>(row.tables_json) ??
        result.recordset.map((item) => ({
          key: String(item.table_key ?? item.key ?? ""),
          title: String(item.table_title ?? item.title ?? ""),
          columns: (parseJson<string[]>(item.columns_json) ?? item.columns ?? []) as string[],
          rows: (parseJson<Array<Array<string | number | null>>>(item.rows_json) ?? item.rows ?? []) as Array<
            Array<string | number | null>
          >
        }));

      return {
        sector: String(row.sector ?? sector),
        generatedAt: normalizeGeneratedAt(row.generated_at),
        replicationLagMinutes: normalizeReplicationLag(row.replication_lag_minutes),
        tables
      };
    } catch (error) {
      if (config.enableMockFallback || isMissingViewError(error)) {
        return null;
      }
      throw error;
    }
  };

  const close = async (): Promise<void> => {
    await pool.close();
  };

  return { getStatus, getDetail, close };
};
