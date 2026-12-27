"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { DataSourceBadge, PriorityBadge } from "@/components/StatusBadge";
import { useWorkspace } from "@/hooks/useWorkspace";
import { cn } from "@/lib/format";
import { BulletImprovement } from "@/types/resume";

type CategoryFilter = "all" | BulletImprovement["category"];

const FILTER_TABS: { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "All Suggestions" },
  { id: "impact", label: "Impact & Metrics" },
  { id: "verbs", label: "Action Verbs" },
  { id: "keywords", label: "Keywords" },
  { id: "clarity", label: "Clarity" },
];

export default function ResumeImprovementPage() {
  const { activeReport } = useWorkspace();
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredBullets =
    selectedCategory === "all"
      ? activeReport.bulletImprovements
      : activeReport.bulletImprovements.filter((b) => b.category === selectedCategory);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <DashboardShell
      title="Resume Improvement"
      description={`Actionable bullet rewrites, verb upgrades, and keyword additions for ${activeReport.fileName}.`}
      actions={
        <>
          <DataSourceBadge isDemo={activeReport.isDemoData} />
          <Link
            href="/analysis"
            className="rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-subtle transition-colors"
          >
            Back to Full Report
          </Link>
        </>
      }
    >
      {/* Category Filters */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {FILTER_TABS.map((tab) => {
            const active = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={cn(
                  "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-accent-border bg-accent-soft text-accent"
                    : "border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <span className="text-xs text-ink-muted">
          Showing {filteredBullets.length} of {activeReport.bulletImprovements.length} rewrites
        </span>
      </div>

      {/* Before / After Bullet Comparisons */}
      <div className="space-y-4">
        {filteredBullets.length === 0 ? (
          <div className="rounded-lg border border-line bg-surface p-8 text-center text-sm text-ink-secondary">
            No bullet suggestions in this category for the current resume.
          </div>
        ) : (
          filteredBullets.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <div key={item.id} className="rounded-lg border border-line bg-surface p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                  <div>
                    <span className="text-xs font-semibold text-ink">{item.section}</span>
                    <p className="mt-0.5 text-xs text-ink-muted">{item.issue}</p>
                  </div>
                  <span className="rounded border border-line bg-subtle px-2 py-0.5 text-[11px] font-medium capitalize text-ink-secondary">
                    {item.category}
                  </span>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div className="rounded-md border border-red-200/80 bg-red-50/40 p-3.5 dark:border-red-900/70 dark:bg-red-950/20">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-red-700 dark:text-red-400">
                      Before (Current Draft)
                    </span>
                    <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
                      {item.before}
                    </p>
                  </div>

                  <div className="rounded-md border border-emerald-200/90 bg-emerald-50/40 p-3.5 dark:border-emerald-900/70 dark:bg-emerald-950/20">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        Suggested Rewrite
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.id, item.after)}
                        className="inline-flex items-center gap-1 rounded border border-line bg-surface px-2 py-1 text-[11px] font-medium text-ink hover:bg-subtle transition-colors"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-1.5 text-sm text-ink leading-relaxed">{item.after}</p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-ink-muted">Recommended verbs:</span>
                  {item.suggestedVerbs.map((verb) => (
                    <span
                      key={verb}
                      className="rounded border border-line bg-canvas px-2 py-0.5 font-mono text-[11px] text-ink"
                    >
                      {verb}
                    </span>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Action Verbs + Missing Keywords / Skills Guidance */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <section className="rounded-lg border border-line bg-surface p-5 lg:col-span-5">
          <h3 className="text-sm font-semibold text-ink">Strong Action Verbs to Use</h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            Click any verb to copy it to your clipboard.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {activeReport.actionVerbsToAdd.map((verb) => {
              const verbKey = `verb-${verb}`;
              const copied = copiedId === verbKey;
              return (
                <button
                  key={verb}
                  type="button"
                  onClick={() => handleCopy(verbKey, verb)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-line bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink hover:border-accent-border hover:bg-accent-soft/40 transition-colors"
                >
                  <span>{verb}</span>
                  {copied ? (
                    <Check className="h-3 w-3 text-emerald-600" />
                  ) : (
                    <Copy className="h-3 w-3 text-ink-muted" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-lg border border-line bg-surface p-5 lg:col-span-7">
          <h3 className="text-sm font-semibold text-ink">
            Skills &amp; Keyword Improvement Priorities
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            Add these terms only where you have real project or coursework experience.
          </p>

          <div className="mt-4 space-y-2.5">
            {activeReport.missingKeywords.map((kw) => (
              <div
                key={kw.keyword}
                className="flex flex-col gap-2 rounded-md border border-line bg-canvas p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-ink">
                      {kw.keyword}
                    </span>
                    <span className="text-[11px] text-ink-muted">· {kw.category}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink-secondary">{kw.reason}</p>
                </div>
                <PriorityBadge priority={kw.importance} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
