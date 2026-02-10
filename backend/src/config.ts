export type Config = {
  port: number;
  mssqlConnectionString?: string;
  mssqlConfig?: {
    user: string;
    password: string;
    server: string;
    database: string;
    options?: {
      encrypt?: boolean;
      trustServerCertificate?: boolean;
    };
  };
  requestTimeoutMs: number;
  cacheTtlSeconds: number;
  sectors?: string[];
  enableMockFallback: boolean;
};

const parseNumber = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const parseSectors = (value: string | undefined): string[] | undefined => {
  if (!value) return undefined;
  const sectors = value
    .split(",")
    .map((sector) => sector.trim())
    .filter((sector) => sector.length > 0);
  return sectors.length > 0 ? sectors : undefined;
};

export const loadConfig = (): Config => {
  const port = parseNumber(process.env.PORT, 3001);
  const requestTimeoutMs = parseNumber(process.env.DB_REQUEST_TIMEOUT_MS, 5000);
  const cacheTtlSeconds = parseNumber(process.env.CACHE_TTL_SECONDS, 15);
  const sectors = parseSectors(process.env.SECTORS);
  const enableMockFallback = process.env.MOCK_VIEWS === "true";

  if (process.env.MSSQL_CONNECTION_STRING) {
    return {
      port,
      mssqlConnectionString: process.env.MSSQL_CONNECTION_STRING,
      requestTimeoutMs,
      cacheTtlSeconds,
      sectors,
      enableMockFallback
    };
  }

  const user = process.env.MSSQL_USER;
  const password = process.env.MSSQL_PASSWORD;
  const server = process.env.MSSQL_SERVER;
  const database = process.env.MSSQL_DATABASE;

  if (user && password && server && database) {
    return {
      port,
      mssqlConfig: {
        user,
        password,
        server,
        database,
        options: {
          encrypt: process.env.MSSQL_ENCRYPT === "true",
          trustServerCertificate: process.env.MSSQL_TRUST_CERT === "true"
        }
      },
      requestTimeoutMs,
      cacheTtlSeconds,
      sectors,
      enableMockFallback
    };
  }

  return {
    port,
    requestTimeoutMs,
    cacheTtlSeconds,
    sectors,
    enableMockFallback
  };
};
