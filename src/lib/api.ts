/**
 * Cliente API para Agamotto — barrel re-export.
 *
 * La implementación vive en `lib/api/*` (un módulo por dominio: runs, analytics,
 * insights, alerts, reports, map, upload, notifications). Este archivo solo
 * reexporta todo para que los imports existentes (`from "@/lib/api"`) sigan
 * funcionando sin cambios. El plumbing compartido (fetchApi, getAuthHeaders)
 * vive en `lib/api/client.ts` y es interno: no se reexporta aquí.
 */

export * from "./api/runs";
export * from "./api/analytics";
export * from "./api/insights";
export * from "./api/alerts";
export * from "./api/reports";
export * from "./api/map";
export * from "./api/upload";
export * from "./api/notifications";
