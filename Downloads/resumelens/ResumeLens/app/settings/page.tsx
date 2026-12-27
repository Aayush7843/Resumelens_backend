"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, RotateCcw } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useWorkspace } from "@/hooks/useWorkspace";
import { API_BASE_URL } from "@/services/api";
import { cn } from "@/lib/format";
import { ThemePreference } from "@/types/user";

const THEME_OPTIONS: { value: ThemePreference; label: string; note: string }[] = [
  { value: "light", label: "Light", note: "Crisp white and off-white workspace" },
  { value: "dark", label: "Dark", note: "Low-glare charcoal surface" },
  { value: "system", label: "System", note: "Matches your Windows theme setting" },
];

export default function SettingsPage() {
  const router = useRouter();
  const { settings, updateSettingsState, resetDemoWorkspace, signOutUser, backendConnected } = useWorkspace();
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleResetDemo = () => {
    resetDemoWorkspace();
    setResetMessage("Demo workspace data and preferences restored to defaults.");
  };

  const handleLogout = async () => {
    await signOutUser();
    router.push("/login");
  };

  return (
    <DashboardShell
      title="Settings"
      description="Configure theme preferences, analysis defaults, and inspect backend connection status."
    >
      <div className="max-w-3xl space-y-6">
        {/* Theme Preferences */}
        <section className="rounded-lg border border-line bg-surface p-5">
          <h2 className="text-sm font-semibold text-ink">Appearance</h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Choose how the application renders across workspace pages.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {THEME_OPTIONS.map((option) => {
              const active = settings.theme === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => updateSettingsState({ theme: option.value })}
                  className={cn(
                    "rounded-md border p-3.5 text-left transition-colors",
                    active
                      ? "border-accent-border bg-accent-soft/60 text-ink"
                      : "border-line bg-canvas text-ink-secondary hover:bg-subtle hover:text-ink"
                  )}
                >
                  <span className="block text-xs font-semibold text-ink">{option.label}</span>
                  <span className="mt-1 block text-[11px] text-ink-muted">{option.note}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Workspace Behavior */}
        <section className="rounded-lg border border-line bg-surface p-5 space-y-4">
          <h2 className="text-sm font-semibold text-ink">Analysis Preferences</h2>

          <label className="flex items-start justify-between gap-4 border-b border-line pb-3">
            <div>
              <span className="block text-xs font-medium text-ink">
                Run ATS structure checks automatically
              </span>
              <span className="block text-[11px] text-ink-muted">
                Include formatting and section order checks whenever a new resume is submitted.
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.autoRunAtsChecks}
              onChange={(e) =>
                updateSettingsState({ autoRunAtsChecks: e.target.checked })
              }
              className="mt-1 h-4 w-4 rounded border-line text-accent focus:ring-accent"
            />
          </label>

          <label className="flex items-start justify-between gap-4 border-b border-line pb-3">
            <div>
              <span className="block text-xs font-medium text-ink">Compact report tables</span>
              <span className="block text-[11px] text-ink-muted">
                Reduces padding in skills and history tables on desktop screens.
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.compactTables}
              onChange={(e) => updateSettingsState({ compactTables: e.target.checked })}
              className="mt-1 h-4 w-4 rounded border-line text-accent focus:ring-accent"
            />
          </label>

          <label className="flex items-start justify-between gap-4">
            <div>
              <span className="block text-xs font-medium text-ink">
                Email report notifications
              </span>
              <span className="block text-[11px] text-ink-muted">
                Requires backend email service integration once deployed.
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={(e) =>
                updateSettingsState({ emailNotifications: e.target.checked })
              }
              className="mt-1 h-4 w-4 rounded border-line text-accent focus:ring-accent"
            />
          </label>
        </section>

        {/* Backend Connection Status */}
        <section className="rounded-lg border border-line bg-surface p-5 space-y-3">
          <h2 className="text-sm font-semibold text-ink">Backend Integration Status</h2>
          <dl className="space-y-2 text-xs">
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-ink-muted">Mode</dt>
              <dd className="font-medium text-ink">
                {backendConnected ? "Connected to Backend API" : "Demo Mode (Local Sample Data)"}
              </dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-ink-muted">NEXT_PUBLIC_API_BASE_URL</dt>
              <dd className="font-mono text-ink">
                {API_BASE_URL || "(not configured — set in .env.local)"}
              </dd>
            </div>
          </dl>
          <p className="text-[11px] text-ink-muted leading-relaxed">
            To connect your teammate&apos;s backend, copy <code className="font-mono">.env.example</code>{" "}
            to <code className="font-mono">.env.local</code>, set{" "}
            <code className="font-mono">NEXT_PUBLIC_API_BASE_URL</code>, and restart the Next.js
            dev server.
          </p>
        </section>

        {/* Workspace Actions */}
        <section className="rounded-lg border border-line bg-surface p-5">
          <h2 className="text-sm font-semibold text-ink">Session &amp; Demo State</h2>
          {resetMessage && (
            <p className="mt-2 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
              {resetMessage}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 rounded-md border border-line-strong bg-canvas px-3.5 py-2 text-xs font-medium text-ink hover:bg-subtle transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-surface px-3.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/30 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
