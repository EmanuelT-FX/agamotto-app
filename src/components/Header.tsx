"use client";

import { Bell } from "lucide-react";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/ui/Breadcrumbs";
import { GlobalSearch } from "@/components/ui/GlobalSearch";

interface HeaderProps {
  title?: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
}

export function Header({ title, subtitle, breadcrumbs }: HeaderProps) {
  const showBreadcrumbs =
    breadcrumbs &&
    breadcrumbs.length > 0 &&
    !(breadcrumbs.length === 1 && breadcrumbs[0].label === title);

  return (
    <header className="sticky top-0 z-30 flex min-h-[72px] shrink-0 items-center justify-between gap-6 border-b border-[var(--border-default)] bg-[var(--bg-surface)]/98 backdrop-blur px-6 py-4">
      <div className="flex min-w-0 flex-1 flex-col gap-1 py-1">
        {showBreadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        <div className="flex flex-col gap-0.5">
          {title && (
            <h1 className="truncate text-xl font-semibold leading-tight text-[var(--text-primary)]">
              {title}
            </h1>
          )}
          {subtitle && (
            <p className="text-sm leading-snug text-[var(--text-muted)]">{subtitle}</p>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-4">
        <GlobalSearch />
        <button className="relative rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition">
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--accent-rose)]" />
        </button>
      </div>
    </header>
  );
}
