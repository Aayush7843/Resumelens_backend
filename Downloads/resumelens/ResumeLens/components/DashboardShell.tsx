"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Lock, LogOut, Menu, UploadCloud } from "lucide-react";
import { useWorkspace } from "@/hooks/useWorkspace";
import { Sidebar } from "./Sidebar";
import { DataSourceBadge } from "./StatusBadge";
import { ThemeToggle } from "./ThemeToggle";

interface DashboardShellProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function DashboardShell({
  title,
  description,
  actions,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const {
    isHydrated,
    isAuthenticated,
    backendConnected,
    history,
    activeReport,
    setActiveReportById,
    signOutUser,
  } = useWorkspace();

  const loginHref = `/login?redirect=${encodeURIComponent(pathname || "/dashboard")}`;

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      router.replace(loginHref);
    }
  }, [isHydrated, isAuthenticated, loginHref, router]);

  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4 text-sm text-ink-secondary">
        Checking session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <div className="w-full max-w-sm rounded-lg border border-line bg-surface p-6 text-center shadow-card">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-md border border-line bg-subtle text-accent">
            <Lock className="h-4 w-4" />
          </div>
          <h1 className="mt-4 text-base font-semibold text-ink">Sign in required</h1>
          <p className="mt-1.5 text-xs text-ink-secondary leading-relaxed">
            You need to sign in before accessing workspace features. Redirecting to sign in...
          </p>
          <Link
            href={loginHref}
            className="mt-4 inline-flex w-full items-center justify-center rounded-md bg-accent px-4 py-2 text-xs font-medium text-white hover:bg-accent-hover transition-colors"
          >
            Continue to Sign in
          </Link>
        </div>
      </div>
    );
  }

  const handleSignOut = async () => {
    await signOutUser();
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex lg:hidden items-center justify-center rounded-md border border-line p-1.5 text-ink-secondary hover:bg-subtle hover:text-ink"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              {history.length > 0 ? (
                <>
                  <label htmlFor="active-resume-select" className="sr-only">
                    Active resume report
                  </label>
                  <select
                    id="active-resume-select"
                    value={history.some((item) => item.id === activeReport.id) ? activeReport.id : history[0].id}
                    onChange={(e) => setActiveReportById(e.target.value)}
                    className="max-w-[128px] sm:max-w-[260px] truncate rounded-md border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink hover:border-line-strong"
                  >
                    {history.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.fileName}
                      </option>
                    ))}
                  </select>
                  <DataSourceBadge isDemo={!backendConnected || activeReport.isDemoData} />
                </>
              ) : (
                <>
                  <span className="rounded-md border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink-muted">
                    No resume selected
                  </span>
                  {!backendConnected && <DataSourceBadge isDemo />}
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/upload"
              className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover transition-colors"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Upload Resume</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              title="Sign out"
              className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-subtle hover:text-ink transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Sign out</span>
            </button>
          </div>
        </header>

        <main className="rl-shell-main mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
          <div className="rl-page-head mb-8 flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-3xl text-ink sm:text-4xl">{title}</h1>
              {description && (
                <p className="mt-1 text-sm text-ink-secondary">{description}</p>
              )}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>

          <div className="rl-stagger">{children}</div>
        </main>
      </div>
    </div>
  );
}
