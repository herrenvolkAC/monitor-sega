# Monitor Online Sega - Backend

Backend BFF read-only para Monitor Online Sega (Cockpit).

## Requisitos

- Node.js 18+
- Acceso a SQL Server (vistas `vw_monitor_status` y `vw_monitor_detail`)

## Configuración de entorno

Variables principales:

- `PORT` (default: `3001`)
- `MSSQL_CONNECTION_STRING` (recomendado)
- Alternativa si no usás connection string:
  - `MSSQL_USER`
  - `MSSQL_PASSWORD`
  - `MSSQL_SERVER`
  - `MSSQL_DATABASE`
  - `MSSQL_ENCRYPT` (default: false)
  - `MSSQL_TRUST_CERT` (default: false)
- `DB_REQUEST_TIMEOUT_MS` (default: `5000`)
- `CACHE_TTL_SECONDS` (default: `15`)
- `SECTORS` (lista separada por comas; si no está se acepta cualquier sector)
- `MOCK_VIEWS` (`true` para usar mocks cuando las vistas aún no existen)

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run test
```

## Cómo correr

```bash
cd backend
npm i
npm run dev
```

## Endpoints

### GET /health

```bash
curl http://localhost:3001/health
```

### GET /status?sector=...

```bash
curl "http://localhost:3001/status?sector=Premios"
```

Respuesta:

```json
{
  "sector": "Premios",
  "generatedAt": "2024-04-01T12:00:00.000Z",
  "replicationLagMinutes": 2,
  "kpis": [
    { "key": "kpi-1", "label": "Label", "value": 10, "unit": "%", "status": "green" }
  ],
  "notes": ["nota opcional"]
}
```

### GET /detail?sector=...

```bash
curl "http://localhost:3001/detail?sector=Premios"
```

Respuesta:

```json
{
  "sector": "Premios",
  "generatedAt": "2024-04-01T12:00:00.000Z",
  "replicationLagMinutes": 2,
  "tables": [
    {
      "key": "tabla-1",
      "title": "Tabla",
      "columns": ["Col1", "Col2"],
      "rows": [["A", 1]]
    }
  ]
}
```

## Notas sobre las vistas

Este backend consulta exclusivamente vistas:

- `vw_monitor_status` (filtrable por `sector`)
- `vw_monitor_detail` (filtrable por `sector`)

Si las vistas aún no existen, podés usar `MOCK_VIEWS=true` para devolver datos de ejemplo.
