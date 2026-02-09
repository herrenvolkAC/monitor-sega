# Codex instructions (Monitor Online Sega)

- Backend only: Fastify + TypeScript. Driver: mssql.
- Read-only. No business logic en Node: la semántica vive en vistas SQL.
- Endpoints mínimos: /health, /status, /detail.
- Pocas dependencias, estructura simple, JSON consistente.
- Validar `sector` y exponer `generatedAt` y `replicationLagMinutes`.
- Preferir mocks solo si faltan vistas, pero dejando el wiring listo.
