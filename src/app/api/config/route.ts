import { NextResponse } from "next/server";
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { loadEnvConfig } from "@next/env";

/** Evita que Next.js pre-renderice esta ruta (en build el env puede estar vacío) */
export const dynamic = "force-dynamic";

function getMapboxToken(): string {
  // 1. process.env (variable correcta)
  let token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN?.trim();
  if (token) return token;
  // 2. process.env (typo común: TOEN en vez de TOKEN)
  token = process.env.NEXT_PUBLIC_MAPBOX_TOEN?.trim();
  if (token) return token;
  // 3. Forzar carga de .env.local
  loadEnvConfig(process.cwd());
  token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN?.trim() ?? process.env.NEXT_PUBLIC_MAPBOX_TOEN?.trim();
  if (token) return token;
  // 4. Leer .env.local directamente (soporta TOKEN y typo TOEN)
  const possiblePaths = [
    join(process.cwd(), ".env.local"),
    join(process.cwd(), "agamotto-app", ".env.local"),
  ];
  for (const envPath of possiblePaths) {
    if (existsSync(envPath)) {
      const content = readFileSync(envPath, "utf-8");
      const match =
        content.match(/NEXT_PUBLIC_MAPBOX_TOKEN\s*=\s*(.+)/) ??
        content.match(/NEXT_PUBLIC_MAPBOX_TOEN\s*=\s*(.+)/);
      if (match) {
        token = match[1].trim().replace(/^["']|["']$/g, "");
        if (token) return token;
      }
    }
  }
  return "";
}

/**
 * Configuración pública del cliente.
 * El token de Mapbox se lee en el servidor (donde .env.local siempre funciona)
 * y se envía al cliente, evitando problemas de inyección con process.env en el bundle.
 */
export async function GET() {
  const mapboxToken = getMapboxToken();
  return NextResponse.json({ mapboxToken });
}
