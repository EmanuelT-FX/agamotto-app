import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Solo permitir URLs de Supabase Storage (detections) */
const ALLOWED_HOST = "supabase.co";
const ALLOWED_PATH = "/storage/v1/object/public/";

function isAllowedUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return (
      u.hostname.endsWith(ALLOWED_HOST) &&
      u.pathname.includes(ALLOWED_PATH) &&
      (u.pathname.endsWith(".html") || u.pathname.includes("/reports/"))
    );
  } catch {
    return false;
  }
}

/**
 * Proxy que sirve el dashboard HTML con Content-Type correcto.
 * Supabase Storage a veces sirve .html como text/plain; este endpoint
 * descarga el archivo y lo devuelve con text/html para que el navegador lo renderice.
 */
export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  if (!url) {
    return NextResponse.json({ error: "Falta el parámetro url" }, { status: 400 });
  }

  if (!isAllowedUrl(url)) {
    return NextResponse.json({ error: "URL no permitida" }, { status: 403 });
  }

  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      return NextResponse.json(
        { error: `Error al obtener el dashboard: ${res.status}` },
        { status: res.status }
      );
    }

    const html = await res.text();
    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=60",
      },
    });
  } catch (e) {
    const err = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: `Error al cargar el dashboard: ${err}` }, { status: 500 });
  }
}
