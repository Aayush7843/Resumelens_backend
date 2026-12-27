"use client";

import Link from "next/link";
import { DashboardShell } from "@/components/DashboardShell";
import { SkillsAnalysis } from "@/components/SkillsAnalysis";
import { DataSourceBadge } from "@/components/StatusBadge";
import { useWorkspace } from "@/hooks/useWorkspace";

export default function SkillsAnalysisPage() {
  const { activeReport } = useWorkspace();

  return (
    <DashboardShell
      title="Skills Analysis"
      description={`Detailed breakdown of technical skills, soft skills, and missing keywords for ${activeReport.fileName}.`}
      actions={
        <>
          <DataSourceBadge isDemo={activeReport.isDemoData} />
          <Link
            href="/job-match"
            className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover transition-colors"
          >
            Compare with Job Description
          </Link>
        </>
      }
    >
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-xs font-medium text-ink-secondary">Technical Skills Found</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-ink tabular-nums">
            {activeReport.technicalSkills.length}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {activeReport.technicalSkills.filter((s) => s.proficiencySignal === "strong").length}{" "}
            strongly evidenced
          </p>
        </div>

        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-xs font-medium text-ink-secondary">Soft Skills Found</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-ink tabular-nums">
            {activeReport.softSkills.length}
          </p>
          <p className="mt-1 text-xs text-ink-muted">Communication &amp; team workflow signals</p>
        </div>

        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-xs font-medium text-ink-secondary">Missing Keywords</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
            {activeReport.missingKeywords.length}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {activeReport.missingKeywords.filter((k) => k.importance === "high").length} high-priority
            gaps
          </p>
        </div>
      </div>

      <SkillsAnalysis
        technicalSkills={activeReport.technicalSkills}
        softSkills={activeReport.softSkills}
        missingSkills={activeReport.missingSkills}
        missingKeywords={activeReport.missingKeywords}
      />
    </DashboardShell>
  );
}
