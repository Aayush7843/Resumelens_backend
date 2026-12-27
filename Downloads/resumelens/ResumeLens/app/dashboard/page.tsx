"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  FileSearch,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { ScoreCard } from "@/components/ScoreCard";
import { AnalysisChart, ScoreTrendChart } from "@/components/AnalysisChart";
import { DataSourceBadge, PriorityBadge } from "@/components/StatusBadge";
import { useWorkspace } from "@/hooks/useWorkspace";
import { formatDate } from "@/lib/format";
import { analysisService } from "@/services/analysisService";
import { DashboardStats, dashboardService } from "@/services/dashboardService";

export default function DashboardOverviewPage() {
  const { user, activeReport, history, lastJobMatch, backendConnected } = useWorkspace();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);

  useEffect(() => {
    if (!backendConnected) return;
    let active = true;
    void dashboardService
      .getStats()
      .then((result) => {
        if (active) setStats(result);
      })
      .catch((error: unknown) => {
        if (active) {
          setStatsError(error instanceof Error ? error.message : "Could not load dashboard statistics.");
        }
      });
    return () => {
      active = false;
    };
  }, [backendConnected]);

  const sectionChartData = [
    { label: "Formatting", score: activeReport.sectionScores.formatting },
    { label: "Skills Coverage", score: activeReport.sectionScores.skills },
    { label: "Experience", score: activeReport.sectionScores.experience },
    { label: "Education", score: activeReport.sectionScores.education },
    { label: "Projects", score: activeReport.sectionScores.projects },
  ];

  const trendData = analysisService.buildImprovementTrend(history);
  const firstName = user.fullName.split(" ")[0] || "Student";

  return (
    <DashboardShell
      title={`Welcome back, ${firstName}`}
      description={`Active target role: ${user.targetRole} · Review your latest resume readiness, improvement trend, and priority actions.`}
      actions={
        <>
          <Link
            href="/analysis"
            className="rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-subtle transition-colors"
          >
            View Full Report
          </Link>
          <Link
            href="/job-match"
            className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover transition-colors"
          >
            Match Job Description
          </Link>
        </>
      }
    >
      {!backendConnected && (
        <div className="mb-6 rounded-md border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
          <strong>Demo Workspace:</strong> Displaying sample analysis data because{" "}
          <code className="font-mono">NEXT_PUBLIC_API_BASE_URL</code> is not configured.
          Connect your teammate&apos;s backend in <code className="font-mono">.env.local</code>{" "}
          to switch to live resume processing.
        </div>
      )}

      {/* Top KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ScoreCard
          label="Latest Overall Score"
          score={activeReport.overallScore}
          subtitle={`Target: ${activeReport.targetRole}`}
        />
        <ScoreCard
          label="ATS Compatibility"
          score={activeReport.atsScore}
          subtitle={`${activeReport.atsChecks.filter((c) => c.status === "pass").length} of ${activeReport.atsChecks.length} checks passed`}
        />
        <ScoreCard
          label="Last Job Match"
          score={lastJobMatch.matchPercentage}
          subtitle={lastJobMatch.jobTitle}
        />
        <div className="rounded-lg border border-line bg-surface p-4 shadow-card flex flex-col justify-between">
          <div>
            <span className="text-xs font-medium text-ink-secondary">Skills &amp; Keywords</span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-ink tabular-nums">
                {activeReport.technicalSkills.length}
              </span>
              <span className="text-xs text-ink-muted">technical</span>
              <span className="font-mono text-lg font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                {activeReport.missingKeywords.length}
              </span>
              <span className="text-xs text-ink-muted">missing</span>
            </div>
          </div>
          <Link
            href="/skills"
            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
          >
            Inspect skill breakdown
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {backendConnected && (
        <section className="mt-4 grid gap-3 rounded-lg border border-line bg-surface p-4 shadow-card sm:grid-cols-3">
          <div>
            <p className="text-xs text-ink-muted">Total resumes analyzed</p>
            <p className="mt-1 font-mono text-xl font-semibold text-ink tabular-nums">
              {stats?.totalResumes ?? "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">Average resume score</p>
            <p className="mt-1 font-mono text-xl font-semibold text-ink tabular-nums">
              {stats ? `${stats.averageResumeScore}/100` : "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">Job matches completed</p>
            <p className="mt-1 font-mono text-xl font-semibold text-ink tabular-nums">
              {stats?.totalJobMatches ?? "—"}
            </p>
          </div>
        </section>
      )}

      {statsError && (
        <p role="alert" className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {statsError}
        </p>
      )}

      {/* Charts Row: Improvement Progress + Section Breakdown */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ScoreTrendChart data={trendData} title="Improvement Progress Across Drafts" />
        </div>
        <div className="lg:col-span-5">
          <AnalysisChart sections={sectionChartData} title="Active Resume Section Scores" />
        </div>
      </div>

      {/* Quick Actions & Top Recommendations */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-line bg-surface p-5 shadow-card lg:col-span-5">
          <h2 className="text-sm font-semibold text-ink">Quick Actions</h2>
          <div className="mt-3 divide-y divide-line">
            <Link
              href="/upload"
              className="flex items-center justify-between py-2.5 text-sm hover:text-accent transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <UploadCloud className="h-4 w-4 text-ink-muted" />
                <span>Upload a new resume draft</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-ink-muted" />
            </Link>
            <Link
              href="/analysis"
              className="flex items-center justify-between py-2.5 text-sm hover:text-accent transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <FileSearch className="h-4 w-4 text-ink-muted" />
                <span>Open detailed assessment report</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-ink-muted" />
            </Link>
            <Link
              href="/improvement"
              className="flex items-center justify-between py-2.5 text-sm hover:text-accent transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-ink-muted" />
                <span>Review bullet-point rewrites</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-ink-muted" />
            </Link>
            <Link
              href="/job-match"
              className="flex items-center justify-between py-2.5 text-sm hover:text-accent transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Briefcase className="h-4 w-4 text-ink-muted" />
                <span>Compare against a job description</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-ink-muted" />
            </Link>
          </div>
        </div>

        <div className="rounded-lg border border-line bg-surface p-5 shadow-card lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">Top Recommendations</h2>
            <Link href="/improvement" className="text-xs font-medium text-accent hover:underline">
              See all
            </Link>
          </div>
          <ul className="mt-3 space-y-2.5">
            {activeReport.recommendations.slice(0, 3).map((rec) => (
              <li key={rec.id} className="rounded-md border border-line bg-canvas p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-ink">{rec.title}</span>
                  <PriorityBadge priority={rec.priority} />
                </div>
                <p className="mt-1 text-xs text-ink-secondary">{rec.section}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recent Activity Table */}
      <section className="mt-6 rounded-lg border border-line bg-surface p-5 shadow-card">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <div>
            <h2 className="text-sm font-semibold text-ink">Recent Resume History</h2>
            <p className="text-xs text-ink-muted">
              Previously uploaded documents and analysis timestamps
            </p>
          </div>
          <Link href="/history" className="text-xs font-medium text-accent hover:underline">
            View all history
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-line text-ink-muted">
                <th className="pb-2.5 font-medium">File Name</th>
                <th className="pb-2.5 font-medium">Target Role</th>
                <th className="pb-2.5 font-medium">Analyzed</th>
                <th className="pb-2.5 font-medium">Overall</th>
                <th className="pb-2.5 font-medium">ATS</th>
                <th className="pb-2.5 font-medium">Source</th>
                <th className="pb-2.5 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {history.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 font-medium text-ink">{item.fileName}</td>
                  <td className="py-3 text-ink-secondary">{item.targetRole}</td>
                  <td className="py-3 font-mono text-ink-secondary">
                    {formatDate(item.analyzedAt)}
                  </td>
                  <td className="py-3 font-mono font-semibold text-ink tabular-nums">
                    {item.overallScore}/100
                  </td>
                  <td className="py-3 font-mono text-ink-secondary tabular-nums">
                    {item.atsScore}/100
                  </td>
                  <td className="py-3">
                    <DataSourceBadge isDemo={item.isDemoData} />
                  </td>
                  <td className="py-3 text-right">
                    <Link
                      href={`/analysis?id=${encodeURIComponent(item.id)}`}
                      className="font-medium text-accent hover:underline"
                    >
                      View report
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardShell>
  );
}
