"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Loader2,
  Share2,
  Sparkles,
  Target,
  Trash2,
  XCircle,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { ScoreCard } from "@/components/ScoreCard";
import {
  AnalysisChart,
  ScoreRing,
  SectionRadarChart,
} from "@/components/AnalysisChart";
import { SkillsAnalysis } from "@/components/SkillsAnalysis";
import { ReportSection } from "@/components/ReportSection";
import { CheckStatusBadge, DataSourceBadge, PriorityBadge } from "@/components/StatusBadge";
import { useWorkspace } from "@/hooks/useWorkspace";
import { formatBytes, formatDate } from "@/lib/format";
import { shareService } from "@/services/shareService";
import { analysisService } from "@/services/analysisService";
import { ShareLink } from "@/types/resume";

function ResumeAnalysisContent() {
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("id");
  const {
    activeReport,
    reports,
    isHydrated,
    backendConnected,
    addAnalyzedReport,
    setActiveReportById,
  } = useWorkspace();

  const [shareLink, setShareLink] = useState<ShareLink | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [isRevokingShare, setIsRevokingShare] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [isLoadingRequestedReport, setIsLoadingRequestedReport] = useState(false);
  const [reportLoadError, setReportLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!isHydrated || !requestedId) {
      setIsLoadingRequestedReport(false);
      setReportLoadError(null);
      return;
    }

    const existingReport = reports.find((report) => report.id === requestedId);
    if (existingReport) {
      setActiveReportById(requestedId);
      setIsLoadingRequestedReport(false);
      setReportLoadError(null);
      return;
    }

    if (!backendConnected) {
      setIsLoadingRequestedReport(false);
      setReportLoadError("This report is not available in the current workspace.");
      return;
    }

    let cancelled = false;
    setIsLoadingRequestedReport(true);
    setReportLoadError(null);

    analysisService
      .getReportById(requestedId)
      .then((res) => {
        if (cancelled) return;
        addAnalyzedReport(res.data);
        setActiveReportById(res.data.id);
      })
      .catch((err) => {
        if (cancelled) return;
        setReportLoadError(
          err instanceof Error ? err.message : "Could not load this analysis report."
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoadingRequestedReport(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    requestedId,
    reports,
    isHydrated,
    backendConnected,
    addAnalyzedReport,
    setActiveReportById,
  ]);

  useEffect(() => {
    setShareLink(null);
    setShareError(null);
    setCopyError(null);
  }, [activeReport.id]);

  const handleCreateShareLink = async () => {
    setShareError(null);
    setIsSharing(true);
    try {
      const res = await shareService.createShareLink(activeReport);
      setShareLink(res.data);
    } catch (err) {
      setShareError(
        err instanceof Error ? err.message : "Could not create the share link. Please try again."
      );
    } finally {
      setIsSharing(false);
    }
  };

  const handleCopyShare = async () => {
    if (!shareLink) return;
    setCopyError(null);
    try {
      await navigator.clipboard.writeText(shareLink.url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      setCopyError("Clipboard access is unavailable. Please copy the link manually.");
    }
  };

  const handleRevokeShare = async () => {
    if (!shareLink) return;
    setShareError(null);
    setIsRevokingShare(true);
    try {
      await shareService.revokeShareLink(shareLink);
      setShareLink(null);
    } catch (error) {
      setShareError(error instanceof Error ? error.message : "Could not revoke the share link.");
    } finally {
      setIsRevokingShare(false);
    }
  };

  const sectionChartData = [
    { label: "Formatting", score: activeReport.sectionScores.formatting },
    { label: "Skills", score: activeReport.sectionScores.skills },
    { label: "Experience", score: activeReport.sectionScores.experience },
    { label: "Education", score: activeReport.sectionScores.education },
    { label: "Projects", score: activeReport.sectionScores.projects },
  ];

  const jdSnapshot = activeReport.jobMatchSnapshot;

  const requestedReportExists = requestedId
    ? reports.some((report) => report.id === requestedId)
    : true;

  if (
    requestedId &&
    (!isHydrated || isLoadingRequestedReport || (!requestedReportExists && !reportLoadError))
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-2 bg-canvas text-sm text-ink-secondary">
        <Loader2 className="h-4 w-4 animate-spin text-accent" />
        Loading analysis report...
      </div>
    );
  }

  if (requestedId && reportLoadError) {
    return (
      <DashboardShell title="Analysis Report" description="The requested report could not be opened.">
        <div role="alert" className="rounded-lg border border-line bg-surface p-6 shadow-card">
          <p className="text-sm text-ink">{reportLoadError}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/history" className="text-xs font-medium text-accent hover:underline">Back to history</Link>
            <Link href="/upload" className="text-xs font-medium text-accent hover:underline">Upload a resume</Link>
          </div>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell
      title="Resume Analysis Report"
      description="Complete diagnostic covering ATS compatibility, contact info, summary, section evaluations, keywords, and sentence rewrites."
      actions={
        <>
          <button
            type="button"
            onClick={handleCreateShareLink}
            disabled={isSharing}
            className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-subtle disabled:opacity-50 transition-colors"
          >
            {isSharing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            Share Preview
          </button>
          <Link
            href="/improvement"
            className="rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-subtle transition-colors"
          >
            Bullet Rewrites
          </Link>
          <Link
            href="/job-match"
            className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover transition-colors"
          >
            Match Against Job
          </Link>
        </>
      }
    >
      {(shareError || copyError) && (
        <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {shareError || copyError}
        </div>
      )}

      {/* Shareable Link Banner (when generated) */}
      {shareLink && (
        <div className="mb-6 flex flex-col gap-2.5 rounded-lg border border-accent-border bg-accent-soft/40 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs">
            <p className="font-semibold text-ink">Sanitized Public Preview Link Ready</p>
            <p className="mt-0.5 text-ink-secondary">
              Excludes personal contact details and raw resume text. Expires{" "}
              {formatDate(shareLink.expiresAt)}.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="max-w-[240px] truncate rounded border border-line bg-surface px-2.5 py-1 font-mono text-[11px] text-ink">
              {shareLink.url}
            </span>
            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink hover:bg-subtle"
            >
              {copiedShare ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
            <Link
              href={`/preview/${encodeURIComponent(shareLink.id)}`}
              className="inline-flex items-center gap-1 rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-white hover:bg-accent-hover"
            >
              Open
              <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={handleRevokeShare}
              disabled={isRevokingShare}
              className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 disabled:opacity-50 dark:border-red-900 dark:text-red-400"
            >
              <Trash2 className="h-3 w-3" />
              {isRevokingShare ? "Revoking" : "Revoke"}
            </button>
          </div>
        </div>
      )}

      {/* Document Metadata Banner */}
      <div className="mb-6 flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-line bg-subtle text-accent">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-ink">{activeReport.fileName}</h2>
              <DataSourceBadge isDemo={activeReport.isDemoData} />
            </div>
            <p className="mt-1 text-xs text-ink-secondary">
              Target role: <span className="font-medium text-ink">{activeReport.targetRole}</span> ·{" "}
              <span className="font-mono">{formatBytes(activeReport.fileSizeBytes)}</span> ·{" "}
              {activeReport.fileType.toUpperCase()} · Analyzed {formatDate(activeReport.analyzedAt)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 border-t border-line pt-3 sm:border-t-0 sm:pt-0">
          <ScoreRing score={activeReport.overallScore} label="Overall" size={72} />
          <ScoreRing score={activeReport.atsScore} label="ATS" size={72} />
          {jdSnapshot && (
            <ScoreRing score={jdSnapshot.matchPercentage} label="Job Match" size={72} />
          )}
        </div>
      </div>

      {/* Top Metrics & Dual Visualizations */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
          <ScoreCard
            label="Overall Resume Score"
            score={activeReport.overallScore}
            subtitle="Composite score across structure, clarity, skills, and impact."
          />
          <ScoreCard
            label="ATS Compatibility Score"
            score={activeReport.atsScore}
            subtitle="Readability by automated tracking and parsing systems."
          />
          <ScoreCard
            label="Experience Quality"
            score={activeReport.sectionScores.experience}
            subtitle="Action verbs, ownership, and measurable outcomes."
          />
          <ScoreCard
            label="Projects & Execution"
            score={activeReport.sectionScores.projects}
            subtitle="Technical depth and clarity of engineering trade-offs."
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
          <AnalysisChart sections={sectionChartData} title="Section Scores" />
          <SectionRadarChart sections={sectionChartData} title="Readiness Radar" />
        </div>
      </div>

      {/* Conditional Job Description Snapshot (only when JD was supplied with upload) */}
      {jdSnapshot && (
        <section className="mt-6 rounded-lg border border-accent-border bg-surface p-5 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-accent" />
              <h3 className="text-sm font-semibold text-ink">
                Job Description Match: {jdSnapshot.jobTitle}
              </h3>
            </div>
            <span className="font-mono text-sm font-semibold text-accent">
              {jdSnapshot.matchPercentage}% Match
            </span>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-ink-muted">Matched Job Keywords</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {jdSnapshot.matchedSkills.map((kw) => (
                  <span
                    key={kw}
                    className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-ink-muted">Missing from Job Description</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {jdSnapshot.missingSkills.map((kw) => (
                  <span
                    key={kw}
                    className="rounded border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Contact Info Audit + ATS Compatibility Table */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <section className="rounded-lg border border-line bg-surface p-5 shadow-card lg:col-span-5">
          <div className="border-b border-line pb-3">
            <h3 className="text-sm font-semibold text-ink">Contact Information Audit</h3>
            <p className="text-xs text-ink-muted">
              Essential header fields verified for recruiter reachability
            </p>
          </div>
          <ul className="mt-3.5 space-y-2.5">
            {activeReport.contactFields.map((item) => (
              <li
                key={item.field}
                className="flex items-start justify-between gap-3 rounded-md border border-line bg-canvas px-3 py-2 text-xs"
              >
                <div className="flex items-start gap-2">
                  {item.present ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                  )}
                  <div>
                    <span className="font-semibold text-ink">{item.field}</span>
                    <p className="text-[11px] text-ink-secondary">{item.detail}</p>
                  </div>
                </div>
                <span
                  className={
                    item.present
                      ? "shrink-0 text-[11px] font-medium text-emerald-700 dark:text-emerald-400"
                      : "shrink-0 text-[11px] font-medium text-amber-700 dark:text-amber-400"
                  }
                >
                  {item.present ? "Found" : "Missing"}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border border-line bg-surface p-5 shadow-card lg:col-span-7">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div>
              <h3 className="text-sm font-semibold text-ink">ATS Compatibility Checks</h3>
              <p className="text-xs text-ink-muted">
                Structural and formatting rules checked for automated resume parsers
              </p>
            </div>
            <span className="font-mono text-xs text-ink-secondary">
              {activeReport.atsChecks.filter((c) => c.status === "pass").length}/
              {activeReport.atsChecks.length} passed
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line text-ink-muted">
                  <th className="pb-2 font-medium">Check Rule</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {activeReport.atsChecks.map((check) => (
                  <tr key={check.id}>
                    <td className="py-2.5 pr-3 font-medium text-ink">{check.rule}</td>
                    <td className="py-2.5 pr-3">
                      <CheckStatusBadge status={check.status} />
                    </td>
                    <td className="py-2.5 text-ink-secondary">{check.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="rounded-lg border border-line bg-surface p-5 shadow-card">
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-sm font-semibold text-ink">Resume Strengths</h3>
          </div>
          <ul className="mt-3 space-y-2.5 text-sm text-ink-secondary">
            {activeReport.strengths.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border border-line bg-surface p-5 shadow-card">
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <h3 className="text-sm font-semibold text-ink">Areas to Strengthen</h3>
          </div>
          <ul className="mt-3 space-y-2.5 text-sm text-ink-secondary">
            {activeReport.weaknesses.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Weak Action Verbs & Missing Measurable Achievements */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="rounded-lg border border-line bg-surface p-5 shadow-card">
          <div className="border-b border-line pb-3">
            <h3 className="text-sm font-semibold text-ink">Weak Action Verbs Detected</h3>
            <p className="text-xs text-ink-muted">
              Passive phrasing flagged across experience and project bullets
            </p>
          </div>
          <div className="mt-3.5 space-y-3">
            {activeReport.weakVerbs.map((item, idx) => (
              <div key={idx} className="rounded-md border border-line bg-canvas p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-red-700 dark:text-red-400">
                    &ldquo;{item.weakPhrase}&rdquo;
                  </span>
                  <span className="text-[11px] text-ink-muted">{item.section}</span>
                </div>
                <p className="mt-1 text-xs text-ink-secondary">{item.contextNote}</p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-ink-muted">Try instead:</span>
                  {item.betterVerbs.map((verb) => (
                    <span
                      key={verb}
                      className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 font-mono text-[11px] text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                    >
                      {verb}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-line bg-surface p-5 shadow-card">
          <div className="border-b border-line pb-3">
            <h3 className="text-sm font-semibold text-ink">Missing Measurable Achievements</h3>
            <p className="text-xs text-ink-muted">
              Bullets that would benefit from quantifiable engineering outcomes
            </p>
          </div>
          <div className="mt-3.5 space-y-3">
            {activeReport.missingAchievements.map((item, idx) => (
              <div key={idx} className="rounded-md border border-line bg-canvas p-3">
                <span className="text-xs font-semibold text-ink">{item.section}</span>
                <p className="mt-1 text-xs text-ink-secondary">{item.currentObservation}</p>
                <p className="mt-2 rounded border border-accent-border bg-accent-soft/40 px-2.5 py-1.5 text-xs text-ink">
                  <strong>Suggested metric:</strong> {item.suggestedMetric}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Skills & Missing Keywords */}
      <div className="mt-6">
        <SkillsAnalysis
          technicalSkills={activeReport.technicalSkills}
          softSkills={activeReport.softSkills}
          missingSkills={activeReport.missingSkills}
          missingKeywords={activeReport.missingKeywords}
        />
      </div>

      {/* Section-by-Section Expandable Feedback */}
      <section className="mt-6 space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-ink">Section-by-Section Evaluation</h3>
          <p className="text-xs text-ink-muted">
            Contact information, professional summary, formatting, experience, education, and projects.
          </p>
        </div>

        <ReportSection section={activeReport.contactAnalysis} defaultExpanded={false} />
        <ReportSection section={activeReport.summaryAnalysis} defaultExpanded />
        <ReportSection section={activeReport.formattingAnalysis} defaultExpanded />
        <ReportSection section={activeReport.experienceAnalysis} defaultExpanded />
        <ReportSection section={activeReport.educationAnalysis} defaultExpanded={false} />
        <ReportSection section={activeReport.projectAnalysis} defaultExpanded={false} />
      </section>

      {/* Sentence Improvement Suggestions Preview + Recommendations */}
      <section className="mt-6 rounded-lg border border-line bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" />
            <div>
              <h3 className="text-sm font-semibold text-ink">
                Sentence Improvement Highlights &amp; Recommendations
              </h3>
              <p className="text-xs text-ink-muted">
                Ordered by expected impact on recruiter screening and ATS match
              </p>
            </div>
          </div>
          <Link href="/improvement" className="text-xs font-medium text-accent hover:underline">
            Open full rewrite workspace →
          </Link>
        </div>

        {activeReport.bulletImprovements[0] && (
          <div className="mt-4 rounded-md border border-line bg-canvas p-4">
            <p className="text-xs font-semibold text-ink">
              Sample Rewrite · {activeReport.bulletImprovements[0].section}
            </p>
            <div className="mt-2.5 grid gap-3 md:grid-cols-2">
              <div className="rounded border border-red-200/80 bg-red-50/40 p-3 text-xs text-ink-secondary dark:border-red-900/60 dark:bg-red-950/20">
                <span className="block font-semibold uppercase text-[10px] text-red-700 dark:text-red-400">
                  Before
                </span>
                <p className="mt-1 leading-relaxed">{activeReport.bulletImprovements[0].before}</p>
              </div>
              <div className="rounded border border-emerald-200/90 bg-emerald-50/40 p-3 text-xs text-ink dark:border-emerald-900/60 dark:bg-emerald-950/20">
                <span className="block font-semibold uppercase text-[10px] text-emerald-700 dark:text-emerald-400">
                  Suggested Rewrite
                </span>
                <p className="mt-1 leading-relaxed">{activeReport.bulletImprovements[0].after}</p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 space-y-3">
          {activeReport.recommendations.map((rec) => (
            <div
              key={rec.id}
              className="rounded-md border border-line bg-canvas p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-ink">{rec.title}</span>
                  <span className="rounded bg-subtle px-2 py-0.5 text-[11px] font-medium text-ink-secondary">
                    {rec.section}
                  </span>
                </div>
                <PriorityBadge priority={rec.priority} />
              </div>
              <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
                {rec.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </DashboardShell>
  );
}

export default function ResumeAnalysisPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-ink-secondary">
          Loading analysis report...
        </div>
      }
    >
      <ResumeAnalysisContent />
    </Suspense>
  );
}
