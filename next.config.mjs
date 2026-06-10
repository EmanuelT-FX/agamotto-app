import { readFileSync, existsSync } from "fs";
import { join } from "path";

/** Cargar token de .env.local manualmente (next.config se ejecuta antes de que Next cargue .env) */
function loadMapboxToken() {
  if (process.env.NEXT_PUBLIC_MAPBOX_TOKEN) return process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  if (process.env.NEXT_PUBLIC_MAPBOX_TOEN) return process.env.NEXT_PUBLIC_MAPBOX_TOEN; // typo
  const envPath = join(process.cwd(), ".env.local");
  if (existsSync(envPath)) {
    const content = readFileSync(envPath, "utf-8");
    const m =
      content.match(/NEXT_PUBLIC_MAPBOX_TOKEN\s*=\s*(.+)/) ??
      content.match(/NEXT_PUBLIC_MAPBOX_TOEN\s*=\s*(.+)/);
    if (m) return m[1].trim().replace(/^["']|["']$/g, "");
  }
  return "";
}

const mapboxToken = loadMapboxToken();

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_MAPBOX_TOKEN: mapboxToken,
  },
};

export default nextConfig;
