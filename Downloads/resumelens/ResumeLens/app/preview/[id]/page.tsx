"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  EyeOff,
  Link2Off,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { AnalysisChart, ScoreRing } from "@/components/AnalysisChart";
import { Navbar } from "@/components/Navbar";
import { DataSourceBadge } from "@/components/StatusBadge";
import { formatDate } from "@/lib/format";
import { shareService } from "@/services/shareService";
import { PublicSharePreview } from "@/types/resume";

export default function PublicSharePreviewPage() {
  const params = useParams<{ id: string }>();
  const shareId = params?.id ?? "";

  const [preview, setPreview] = useState<PublicSharePreview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadPreview() {
      if (!shareId) {
        setIsLoading(false);
        setError("Missing preview identifier.");
        return;
      }

      setIsLoading(true);
      setError(null);
      try {
        const res = await shareService.getPublicPreview(shareId);
        if (active) {
          setPreview(res.data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load shared preview."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadPreview();
    return () => {
      active = false;
    };
  }, [shareId]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        {isLoading ? (
          <div className="rounded-xl border border-line bg-surface p-12 text-center">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-accent" />
            <p className="mt-3 text-sm font-medium text-ink">Loading shared resume preview...</p>
            <p className="mt-1 text-xs text-ink-muted">
              Validating share token and sanitization state
            </p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-surface p-8 text-center dark:border-red-900">
            <AlertTriangle className="mx-auto h-8 w-8 text-red-600 dark:text-red-400" />
            <h1 className="mt-3 text-lg font-semibold text-ink">Preview Unavailable</h1>
            <p className="mt-1.5 text-sm text-ink-secondary">{error}</p>
            <Link
              href="/scan"
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-xs font-medium text-white hover:bg-accent-hover"
            >
              Scan a Resume
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : !preview || preview.status === "invalid" ? (
          <div className="rounded-xl border border-line bg-surface p-8 sm:p-10 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-subtle text-ink-secondary">
              <Link2Off className="h-5 w-5" />
            </div>
            <h1 className="mt-4 text-lg font-semibold text-ink">Invalid Preview Link</h1>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-secondary leading-relaxed">
              This shareable resume preview link does not exist or has been revoked by the owner.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/scan"
                className="inline-flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-xs font-medium text-white hover:bg-accent-hover"
              >
                Run Public Resume Scan
              </Link>
              <Link
                href="/preview/demo-share-frontend"
                className="inline-flex items-center gap-1.5 rounded-md border border-line-strong bg-canvas px-4 py-2 text-xs font-medium text-ink hover:bg-subtle"
              >
                View Sample Valid Preview
              </Link>
            </div>
          </div>
        ) : preview.status === "expired" ? (
          <div className="rounded-xl border border-amber-200 bg-surface p-8 sm:p-10 text-center dark:border-amber-900">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
              <Clock className="h-5 w-5" />
            </div>
            <h1 className="mt-4 text-lg font-semibold text-ink">Preview Link Expired</h1>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-secondary leading-relaxed">
              This shared summary for <strong>{preview.targetRole}</strong> expired on{" "}
              <span className="font-mono">{formatDate(preview.expiresAt)}</span>. Ask the owner to
              generate a fresh preview link.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/scan"
                className="inline-flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-xs font-medium text-white hover:bg-accent-hover"
              >
                Scan Your Own Resume
              </Link>
              <Link
                href="/preview/demo-share-frontend"
                className="inline-flex items-center gap-1.5 rounded-md border border-line-strong bg-canvas px-4 py-2 text-xs font-medium text-ink hover:bg-subtle"
              >
                Inspect Active Demo Preview
              </Link>
            </div>
          </div>
        ) : (
          /* Valid Public Sanitized Preview */
          <div className="space-y-6">
            {/* Top Bar */}
            <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <ShieldCheck className="h-3 w-3" />
                    Sanitized Public Preview
                  </span>
                  <DataSourceBadge isDemo={preview.isDemoData} />
                </div>
                <h1 className="mt-2 text-xl font-semibold tracking-tight text-ink">
                  {preview.targetRole} — Readiness Summary
                </h1>
                <p className="mt-1 text-xs text-ink-muted">
                  Analyzed {formatDate(preview.analyzedAt)} · Link expires{" "}
                  {formatDate(preview.expiresAt)}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-line-strong bg-canvas px-3.5 py-2 text-xs font-medium text-ink hover:bg-subtle transition-colors shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Link Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Share Link
                  </>
                )}
              </button>
            </div>

            {/* Privacy Safeguard Notice */}
            <div className="flex items-start gap-2.5 rounded-lg border border-line bg-surface px-4 py-3 text-xs text-ink-secondary">
              <EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>
                <strong>Privacy protected:</strong> Candidate name, email, phone number, and raw
                resume content are intentionally excluded from public preview links.
              </span>
            </div>

            {/* Scores & Section Chart */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="flex flex-wrap items-center justify-around gap-6 rounded-xl border border-line bg-surface p-6 lg:col-span-5">
                <ScoreRing score={preview.overallScore} label="Overall Score" size={88} />
                <ScoreRing score={preview.atsScore} label="ATS Compatibility" size={88} />
                {preview.jobMatchScore !== undefined && (
                  <ScoreRing score={preview.jobMatchScore} label="Job Match" size={88} />
                )}
              </div>

              <div className="lg:col-span-7">
                <AnalysisChart
                  title="Section Readiness Breakdown"
                  sections={[
                    { label: "Formatting", score: preview.sectionScores.formatting },
                    { label: "Skills Coverage", score: preview.sectionScores.skills },
                    { label: "Experience", score: preview.sectionScores.experience },
                    { label: "Education", score: preview.sectionScores.education },
                    { label: "Projects", score: preview.sectionScores.projects },
                  ]}
                />
              </div>
            </div>

            {/* Strengths & Improvements */}
            <div className="grid gap-6 md:grid-cols-2">
              <section className="rounded-xl border border-line bg-surface p-5">
                <h2 className="text-sm font-semibold text-ink">Key Strengths</h2>
                <ul className="mt-3 space-y-2.5 text-sm text-ink-secondary">
                  {preview.topStrengths.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-xl border border-line bg-surface p-5">
                <h2 className="text-sm font-semibold text-ink">Priority Improvements</h2>
                <ul className="mt-3 space-y-2.5 text-sm text-ink-secondary">
                  {preview.topImprovements.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Highlighted Skills & Missing Keywords */}
            <div className="grid gap-6 md:grid-cols-2">
              <section className="rounded-xl border border-line bg-surface p-5">
                <h2 className="text-sm font-semibold text-ink">Detected Core Skills</h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {preview.highlightedSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-ink"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>

              <section className="rounded-xl border border-line bg-surface p-5">
                <h2 className="text-sm font-semibold text-ink">Missing ATS Keywords</h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {preview.missingKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-xs font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </section>
            </div>

            {/* Footer CTA */}
            <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-ink-secondary">
                Want to evaluate your own resume or test expired link handling?
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/preview/demo-share-expired"
                  className="rounded-md border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-ink-secondary hover:bg-subtle hover:text-ink"
                >
                  Test Expired State
                </Link>
                <Link
                  href="/scan"
                  className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3.5 py-1.5 text-xs font-medium text-white hover:bg-accent-hover"
                >
                  Scan Your Resume
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
