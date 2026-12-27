"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  FileSearch,
  History,
  LayoutDashboard,
  Layers,
  Settings,
  Sparkles,
  UploadCloud,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/format";
import { BrandMark } from "./BrandMark";
import { useWorkspace } from "@/hooks/useWorkspace";

export const DASHBOARD_NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Upload Resume", href: "/upload", icon: UploadCloud },
  { label: "Resume Analysis", href: "/analysis", icon: FileSearch },
  { label: "Skills Analysis", href: "/skills", icon: Layers },
  { label: "Resume Improvement", href: "/improvement", icon: Sparkles },
  { label: "Job Description Match", href: "/job-match", icon: Briefcase },
  { label: "Analysis History", href: "/history", icon: History },
] as const;

export const ACCOUNT_NAV_ITEMS = [
  { label: "Profile", href: "/profile", icon: User },
  { label: "Settings", href: "/settings", icon: Settings },
] as const;

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const { user } = useWorkspace();

  const renderNavLink = (item: {
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
  }) => {
    const Icon = item.icon;
    const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onCloseMobile}
        title={collapsed ? item.label : undefined}
        className={cn(
          "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors",
          isActive
            ? "bg-accent-soft text-accent border border-accent-border"
            : "text-ink-secondary hover:bg-subtle hover:text-ink border border-transparent",
          collapsed && "justify-center px-2"
        )}
      >
        <Icon className="h-4 w-4 shrink-0" />
        {!collapsed && <span className="truncate">{item.label}</span>}
      </Link>
    );
  };

  const sidebarBody = (
    <div className="flex h-full flex-col bg-surface/80 backdrop-blur-xl">
      <div
        className={cn(
          "flex h-14 items-center border-b border-line px-3",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        <BrandMark href="/" compact={collapsed} />
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden lg:inline-flex items-center justify-center rounded-md p-1 text-ink-muted hover:bg-subtle hover:text-ink"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="inline-flex lg:hidden items-center justify-center rounded-md p-1 text-ink-muted hover:bg-subtle hover:text-ink"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
        <div>
          {!collapsed && (
            <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Workspace
            </p>
          )}
          <nav className="space-y-0.5" aria-label="Workspace navigation">
            {DASHBOARD_NAV_ITEMS.map(renderNavLink)}
          </nav>
        </div>

        <div>
          {!collapsed && (
            <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Account
            </p>
          )}
          <nav className="space-y-0.5" aria-label="Account navigation">
            {ACCOUNT_NAV_ITEMS.map(renderNavLink)}
          </nav>
        </div>
      </div>

      <div className="border-t border-line p-3">
        <Link
          href="/profile"
          onClick={onCloseMobile}
          className={cn(
            "flex items-center gap-2.5 rounded-md p-1.5 hover:bg-subtle transition-colors",
            collapsed && "justify-center"
          )}
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line bg-subtle text-xs font-semibold text-ink">
            {user.fullName
              .split(" ")
              .map((part) => part[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </span>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-ink">{user.fullName}</p>
              <p className="truncate text-[11px] text-ink-muted">{user.targetRole}</p>
            </div>
          )}
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          "hidden lg:block shrink-0 border-r border-line transition-[width] duration-200",
          collapsed ? "w-16" : "w-60"
        )}
      >
        <div className="sticky top-0 h-screen">{sidebarBody}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/35"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 border-r border-line bg-surface">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
