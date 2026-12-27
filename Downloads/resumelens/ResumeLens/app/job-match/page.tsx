"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, XCircle } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { ScoreRing } from "@/components/AnalysisChart";
import { DataSourceBadge, PriorityBadge } from "@/components/StatusBadge";
import { SAMPLE_JOB_DESCRIPTIONS } from "@/data/demoResumes";
import { useWorkspace } from "@/hooks/useWorkspace";
import { JobMatchResult } from "@/types/resume";
import { resumeService } from "@/services/resumeService";

export default function JobMatchPage() {
  const { activeReport, lastJobMatch, setLastJobMatch, backendConnected } = useWorkspace();

  const [jobTitle, setJobTitle] = useState(lastJobMatch.jobTitle || "Junior Frontend Developer");
  const [jobDescription, setJobDescription] = useState(
    SAMPLE_JOB_DESCRIPTIONS[0].description
  );
  const [error, setError] = useState<string | null>(null);
  const [isMatching, setIsMatching] = useState(false);
  const [matchHistory, setMatchHistory] = useState<JobMatchResult[]>([]);

  useEffect(() => {
    let active = true;
    void resumeService
      .getJobMatchHistory()
      .then(({ data }) => {
        if (active) setMatchHistory(data);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Could not load previous job matches.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLoadSample = (sampleId: string) => {
    const sample = SAMPLE_JOB_DESCRIPTIONS.find((s) => s.id === sampleId);
    if (!sample) return;
    setJobTitle(sample.title);
    setJobDescription(sample.description);
    setError(null);
  };

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!jobTitle.trim()) {
      setError("Please enter a target job title.");
      return;
    }
    if (jobDescription.trim().length < 30) {
      setError("Please paste a job description (at least 30 characters) to run comparison.");
      return;
    }

    setIsMatching(true);
    try {
      const response = await resumeService.matchJobDescription(
        {
          resumeId: activeReport.id,
          jobTitle: jobTitle.trim(),
          jobDescription: jobDescription.trim(),
        },
        activeReport
      );
      setLastJobMatch(response.data);
      const history = await resumeService.getJobMatchHistory();
      setMatchHistory(history.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to compare job description.");
    } finally {
      setIsMatching(false);
    }
  };

  return (
    <DashboardShell
      title="Job Description Matching"
      description={`Compare ${activeReport.fileName} against a target job posting to measure skill alignment.`}
      actions={<DataSourceBadge isDemo={!backendConnected || lastJobMatch.isDemoData} />}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Input Form */}
        <form
          onSubmit={handleCompare}
          className="rounded-lg border border-line bg-surface p-5 space-y-4 lg:col-span-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <h2 className="text-sm font-semibold text-ink">Target Job Posting</h2>
            <div className="flex items-center gap-1.5">
              {SAMPLE_JOB_DESCRIPTIONS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleLoadSample(sample.id)}
                  className="rounded border border-line bg-canvas px-2 py-1 text-[11px] font-medium text-ink-secondary hover:bg-subtle hover:text-ink"
                >
                  Load {sample.title.split(" ")[0]} JD
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="jd-title" className="block text-xs font-medium text-ink">
              Job Title
            </label>
            <input
              id="jd-title"
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g., Junior Frontend Developer"
              className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="jd-body" className="block text-xs font-medium text-ink">
              Job Description / Requirements
            </label>
            <textarea
              id="jd-body"
              rows={11}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the responsibilities and required skills from a job listing..."
              className="mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none leading-relaxed"
            />
          </div>

          {!backendConnected && (
            <p className="text-[11px] text-ink-muted leading-relaxed">
              Demo Mode compares keywords extracted from your pasted job description against the
              active demo resume&apos;s skills list. Connect the backend API for semantic NLP matching.
            </p>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isMatching}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50 transition-colors"
          >
            {isMatching && <Loader2 className="h-4 w-4 animate-spin" />}
            {isMatching ? "Comparing..." : "Compare Resume & Job Description"}
          </button>
        </form>

        {/* Right: Match Results */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-lg border border-line bg-surface p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-ink">
                    Match Result: {lastJobMatch.jobTitle}
                  </h2>
                  <DataSourceBadge isDemo={lastJobMatch.isDemoData} />
                </div>
                <p className="mt-1 text-xs text-ink-secondary">
                  Compared against <span className="font-medium text-ink">{activeReport.fileName}</span>
                </p>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink-secondary">
                  <span>
                    <strong className="font-mono text-emerald-700 dark:text-emerald-400">
                      {lastJobMatch.matchedSkills.length}
                    </strong>{" "}
                    matched skills
                  </span>
                  <span>
                    <strong className="font-mono text-amber-700 dark:text-amber-400">
                      {lastJobMatch.partialMatches.length}
                    </strong>{" "}
                    partial
                  </span>
                  <span>
                    <strong className="font-mono text-red-700 dark:text-red-400">
                      {lastJobMatch.missingSkills.length}
                    </strong>{" "}
                    missing
                  </span>
                </div>
              </div>

              <ScoreRing score={lastJobMatch.matchPercentage} label="Job Match %" size={84} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-lg border border-line bg-surface p-5">
              <div className="flex items-center gap-2 border-b border-line pb-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                <h3 className="text-sm font-semibold text-ink">Matched Skills</h3>
              </div>
              {lastJobMatch.matchedSkills.length === 0 ? (
                <p className="mt-3 text-xs text-ink-muted">No exact matches detected.</p>
              ) : (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {lastJobMatch.matchedSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-lg border border-line bg-surface p-5">
              <div className="flex items-center gap-2 border-b border-line pb-2.5">
                <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                <h3 className="text-sm font-semibold text-ink">Missing Skills</h3>
              </div>
              {lastJobMatch.missingSkills.length === 0 ? (
                <p className="mt-3 text-xs text-ink-muted">
                  All extracted requirements matched your active resume.
                </p>
              ) : (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {lastJobMatch.missingSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded border border-red-200 bg-red-50 px-2 py-1 text-xs font-medium text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </section>
          </div>

          <section className="rounded-lg border border-line bg-surface p-5">
            <h3 className="border-b border-line pb-2.5 text-sm font-semibold text-ink">
              Tailoring Suggestions
            </h3>
            <div className="mt-3 space-y-3">
              {lastJobMatch.suggestions.map((item, idx) => (
                <div key={idx} className="rounded-md border border-line bg-canvas p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-ink">{item.title}</span>
                    <PriorityBadge priority={item.priority} />
                  </div>
                  <p className="mt-1 text-xs text-ink-secondary leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {backendConnected && (
        <section className="mt-6 rounded-lg border border-line bg-surface p-5">
          <h2 className="text-sm font-semibold text-ink">Previous Job Matches</h2>
          {matchHistory.length === 0 ? (
            <p className="mt-2 text-xs text-ink-muted">No saved job matches yet.</p>
          ) : (
            <div className="mt-3 divide-y divide-line">
              {matchHistory.map((match) => (
                <button
                  key={match.id}
                  type="button"
                  onClick={() => setLastJobMatch(match)}
                  className="flex w-full items-center justify-between gap-3 py-2 text-left text-xs hover:text-accent"
                >
                  <span className="truncate">{match.jobTitle}</span>
                  <span className="shrink-0 font-mono">{match.matchPercentage}%</span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </DashboardShell>
  );
}
