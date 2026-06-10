"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

const ROUTE_LABELS: Record<string, string> = {
  "": "Overview",
  runs: "Runs",
  analytics: "Analytics",
  alerts: "Alertas",
  map: "Mapa",
  settings: "Configuración",
  upload: "Subir video",
  "data-quality": "Calidad de datos",
  network: "Gráfico de redes",
};

export function Breadcrumbs({ items }: { items?: BreadcrumbItem[] }) {
  const pathname = usePathname();
  const segments = pathname?.split("/").filter(Boolean) || [];

  const baseLabel = ROUTE_LABELS[segments[0] || ""] || segments[0] || "Overview";
  const crumbs: BreadcrumbItem[] = items?.length
    ? items
    : pathname === "/" || !pathname
      ? [{ label: "Overview" }]
      : [
          { label: baseLabel, href: segments.length === 1 ? undefined : `/${segments[0]}` },
          ...segments.slice(1).map((seg, i) => {
            const href = "/" + segments.slice(0, i + 2).join("/");
            const isLast = i === segments.length - 2;
            return { label: seg, href: isLast ? undefined : href };
          }),
        ];

  return (
    <nav className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
      {crumbs.map((c, i) => (
        <span key={i} className="flex items-center gap-2">
          {i > 0 && <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)]" />}
          {c.href ? (
            <Link
              href={c.href}
              className="hover:text-[var(--text-primary)] transition"
            >
              {c.label}
            </Link>
          ) : (
            <span className="text-[var(--text-primary)] font-medium truncate max-w-[200px]">
              {c.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
