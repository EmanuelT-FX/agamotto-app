"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Video,
  Map,
  BarChart3,
  AlertTriangle,
  Settings,
  Upload,
  Gauge,
  Network,
  Cctv,
} from "lucide-react";
import { AuthButton } from "./AuthButton";

const navItems = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/monitoring", label: "Live", icon: Cctv },
  { href: "/runs", label: "Runs", icon: Video },
  { href: "/upload", label: "Upload", icon: Upload },
  { href: "/map", label: "Map", icon: Map },
];

export function Sidebar() {
  const pathname = usePathname();
  const isRunDetail = pathname?.startsWith("/runs/");

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-24 flex flex-col bg-[var(--bg-surface)] border-r border-[var(--border-default)]">
      <div className="flex h-14 shrink-0 items-center justify-center border-b border-[var(--border-default)]">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-[var(--accent-primary-muted)] flex items-center justify-center">
            <span className="text-[var(--accent-primary)] font-bold text-lg">A</span>
          </div>
        </Link>
      </div>
      <nav className="flex-1 py-4 space-y-2">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 mx-2 rounded-lg transition ${
              pathname === href || (href === "/runs" && isRunDetail)
                ? "bg-[var(--bg-elevated)] text-[var(--accent-primary)]"
                : "text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className="text-[10px] leading-tight text-center break-words max-w-full">
              {label}
            </span>
          </Link>
        ))}
      </nav>
      <div className="border-t border-[var(--border-default)] py-4 space-y-2">
        <Link
          href="/data-quality"
          className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 mx-2 rounded-lg transition ${
            pathname === "/data-quality"
              ? "bg-[var(--bg-elevated)] text-[var(--accent-primary)]"
              : "text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          }`}
        >
          <Gauge className="h-5 w-5 shrink-0" />
          <span className="text-[10px] leading-tight text-center">Quality</span>
        </Link>
        <Link
          href="/network"
          className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 mx-2 rounded-lg transition ${
            pathname === "/network"
              ? "bg-[var(--bg-elevated)] text-[var(--accent-primary)]"
              : "text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          }`}
        >
          <Network className="h-5 w-5 shrink-0" />
          <span className="text-[10px] leading-tight text-center">Network</span>
        </Link>
        <Link
          href="/analytics"
          className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 mx-2 rounded-lg transition ${
            pathname === "/analytics"
              ? "bg-[var(--bg-elevated)] text-[var(--accent-primary)]"
              : "text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          }`}
        >
          <BarChart3 className="h-5 w-5 shrink-0" />
          <span className="text-[10px] leading-tight text-center">Analytics</span>
        </Link>
        <Link
          href="/alerts"
          className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 mx-2 rounded-lg transition ${
            pathname === "/alerts"
              ? "bg-[var(--bg-elevated)] text-[var(--accent-primary)]"
              : "text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          }`}
        >
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span className="text-[10px] leading-tight text-center">Alerts</span>
        </Link>
        <Link
          href="/settings"
          className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 mx-2 rounded-lg transition ${
            pathname === "/settings"
              ? "bg-[var(--bg-elevated)] text-[var(--accent-primary)]"
              : "text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          }`}
        >
          <Settings className="h-5 w-5 shrink-0" />
          <span className="text-[10px] leading-tight text-center">Settings</span>
        </Link>
        <AuthButton />
      </div>
    </aside>
  );
}
